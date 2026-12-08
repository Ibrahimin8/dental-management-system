import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuditAction,
  InvoiceStatus,
  Prisma,
  Role,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreatePaymentDto } from './dto/create-payment.dto';

interface CurrentUser {
  userId: number;
  email: string;
  role: Role;
}

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(dto: CreatePaymentDto, currentUser: CurrentUser) {
    const amount = new Prisma.Decimal(dto.amount);
    if (!amount.isFinite() || amount.lte(0) || amount.decimalPlaces() > 2) {
      throw new BadRequestException('Payment amount must be positive with at most two decimal places');
    }

    // PostgreSQL SERIALIZABLE isolation prevents simultaneous payments from
    // successfully spending the same remaining invoice balance. Retry P2034.
    const maxAttempts = 5;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await this.prisma.$transaction(
          async (tx) => {
            const invoice = await tx.invoice.findUnique({
              where: { id: dto.invoiceId },
              include: {
                patient: {
                  include: {
                    user: {
                      select: { id: true, firstName: true, lastName: true, email: true },
                    },
                  },
                },
              },
            });

            if (!invoice) {
              throw new NotFoundException(`Invoice with ID ${dto.invoiceId} not found`);
            }
            if (invoice.status === InvoiceStatus.CANCELLED) {
              throw new BadRequestException('Cannot record a payment for a cancelled invoice');
            }

            const total = invoice.totalAmount;
            const paid = invoice.paidAmount;
            const remaining = total.minus(paid);

            if (invoice.status === InvoiceStatus.PAID || remaining.lte(0)) {
              throw new BadRequestException(`Invoice with ID ${invoice.id} is already fully paid`);
            }
            if (amount.gt(remaining)) {
              throw new BadRequestException(
                `Payment exceeds remaining balance. Remaining balance: ${remaining.toFixed(2)} ETB`,
              );
            }

            const payment = await tx.payment.create({
              data: {
                invoiceId: dto.invoiceId,
                amount,
                method: dto.method,
                reference: dto.reference,
                notes: dto.notes,
              },
            });

            const newPaid = paid.plus(amount);
            const status = newPaid.gte(total)
              ? InvoiceStatus.PAID
              : InvoiceStatus.PARTIALLY_PAID;

            const updatedInvoice = await tx.invoice.update({
              where: { id: invoice.id },
              data: { paidAmount: newPaid, status },
              include: {
                patient: {
                  include: {
                    user: {
                      select: { id: true, firstName: true, lastName: true, email: true },
                    },
                  },
                },
                items: true,
                payments: { orderBy: { paymentDate: 'desc' } },
              },
            });

            await this.auditLogsService.log(
              currentUser.userId,
              AuditAction.PAYMENT,
              'PAYMENT',
              payment.id,
              `Recorded payment of ${amount.toFixed(2)} ETB for invoice ID ${dto.invoiceId} (Method: ${dto.method})`,
              undefined,
              tx,
            );

            return {
              message: 'Payment recorded successfully',
              payment,
              invoice: {
                id: updatedInvoice.id,
                patientId: updatedInvoice.patientId,
                totalAmount: Number(updatedInvoice.totalAmount),
                paidAmount: Number(updatedInvoice.paidAmount),
                remainingAmount: Number(total.minus(newPaid)),
                status: updatedInvoice.status,
              },
              patient: updatedInvoice.patient,
              payments: updatedInvoice.payments,
            };
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        );
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2034' &&
          attempt < maxAttempts
        ) {
          continue;
        }
        throw error;
      }
    }
    throw new BadRequestException('Payment could not be completed; please retry');
  }

  async findAll() {
    return this.prisma.payment.findMany({
      include: {
        invoice: {
          include: {
            patient: {
              include: {
                user: {
                  select: { id: true, firstName: true, lastName: true, email: true },
                },
              },
            },
          },
        },
      },
      orderBy: { paymentDate: 'desc' },
    });
  }

  async findOne(id: number) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        invoice: {
          include: {
            patient: {
              include: {
                user: {
                  select: { id: true, firstName: true, lastName: true, email: true },
                },
              },
            },
            items: true,
            payments: { orderBy: { paymentDate: 'desc' } },
          },
        },
      },
    });
    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }
    return payment;
  }

  async findByInvoice(invoiceId: number) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      select: { id: true },
    });
    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${invoiceId} not found`);
    }
    return this.prisma.payment.findMany({
      where: { invoiceId },
      include: {
        invoice: {
          include: {
            patient: {
              include: {
                user: {
                  select: { id: true, firstName: true, lastName: true, email: true },
                },
              },
            },
          },
        },
      },
      orderBy: { paymentDate: 'desc' },
    });
  }

  async findByPatient(patientId: number) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
      select: { id: true },
    });
    if (!patient) {
      throw new NotFoundException(`Patient with ID ${patientId} not found`);
    }
    return this.prisma.payment.findMany({
      where: { invoice: { patientId } },
      include: { invoice: true },
      orderBy: { paymentDate: 'desc' },
    });
  }
}
