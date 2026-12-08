import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditAction, InvoiceStatus, Prisma, Role, TreatmentPlanStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateInvoiceDto, CreateInvoiceItemDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';

interface CurrentUser { userId: number; email: string; role: Role }
const invoiceInclude = {
  patient: { include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } } },
  treatmentPlan: true,
  items: true,
  payments: { orderBy: { paymentDate: 'desc' as const } },
};

@Injectable()
export class InvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  private money(value: number | Prisma.Decimal, field: string): Prisma.Decimal {
    const result = new Prisma.Decimal(value);
    if (!result.isFinite() || result.lt(0) || result.decimalPlaces() > 2) {
      throw new BadRequestException(`${field} must be non-negative with at most two decimal places`);
    }
    return result;
  }

  private itemsData(items: CreateInvoiceItemDto[] | undefined, total: Prisma.Decimal) {
    if (items === undefined) return undefined;
    const mapped = items.map((item) => {
      const quantity = item.quantity ?? 1;
      if (!Number.isInteger(quantity) || quantity < 1 || !item.description.trim()) {
        throw new BadRequestException('Invoice items require a description and a positive integer quantity');
      }
      const unitPrice = this.money(item.unitPrice, 'Item unitPrice');
      return { description: item.description, quantity, unitPrice, total: unitPrice.mul(quantity) };
    });
    const sum = mapped.reduce((acc, item) => acc.plus(item.total), new Prisma.Decimal(0));
    if (!sum.eq(total)) throw new BadRequestException(`Invoice totalAmount must equal the sum of items (${sum.toFixed(2)} ETB)`);
    return mapped;
  }

  private async validatePlan(
    tx: Prisma.TransactionClient,
    planId: number | null | undefined,
    patientId: number,
    requestedTotal: Prisma.Decimal,
    excludeInvoiceId?: number,
  ) {
    if (planId == null) return;
    const plan = await tx.treatmentPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException(`Treatment plan with ID ${planId} not found`);
    if (plan.patientId !== patientId) throw new BadRequestException('Treatment plan does not belong to the selected patient');
    if (plan.status !== TreatmentPlanStatus.ACTIVE) throw new BadRequestException('Only active treatment plans can be invoiced');
    const existing = await tx.invoice.aggregate({
      where: { treatmentPlanId: planId, status: { not: InvoiceStatus.CANCELLED }, ...(excludeInvoiceId ? { id: { not: excludeInvoiceId } } : {}) },
      _sum: { totalAmount: true },
    });
    const alreadyInvoiced = existing._sum.totalAmount ?? new Prisma.Decimal(0);
    const remaining = plan.totalCost.minus(alreadyInvoiced);
    if (requestedTotal.gt(remaining)) {
      throw new BadRequestException(`Treatment plan remaining billable budget is ${remaining.toFixed(2)} ETB; requested ${requestedTotal.toFixed(2)} ETB`);
    }
  }

  private async withRetry<T>(work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await this.prisma.$transaction(work, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034' && attempt < 4) continue;
        throw error;
      }
    }
    throw new ConflictException('Invoice transaction could not complete; retry');
  }

  async create(dto: CreateInvoiceDto, currentUser: CurrentUser) {
    const total = this.money(dto.totalAmount, 'totalAmount');
    const items = this.itemsData(dto.items, total);
    return this.withRetry(async (tx) => {
      const patient = await tx.patient.findUnique({ where: { id: dto.patientId } });
      if (!patient) throw new NotFoundException(`Patient with ID ${dto.patientId} not found`);
      await this.validatePlan(tx, dto.treatmentPlanId, dto.patientId, total);
      const invoice = await tx.invoice.create({
        data: {
          patientId: dto.patientId,
          treatmentPlanId: dto.treatmentPlanId,
          totalAmount: total,
          paidAmount: new Prisma.Decimal(0),
          status: InvoiceStatus.UNPAID,
          notes: dto.notes,
          invoiceDate: dto.invoiceDate ? new Date(dto.invoiceDate) : undefined,
          items: items !== undefined ? { create: items } : undefined,
        },
        include: invoiceInclude,
      });
      await this.auditLogsService.log(currentUser.userId, AuditAction.CREATE, 'INVOICE', invoice.id,
        `Created invoice ${invoice.id} for patient ${invoice.patientId}, amount ${total.toFixed(2)} ETB`, undefined, tx);
      return invoice;
    });
  }

  async findAll() {
    return this.prisma.invoice.findMany({ include: invoiceInclude, orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: number) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id }, include: invoiceInclude });
    if (!invoice) throw new NotFoundException(`Invoice with ID ${id} not found`);
    return invoice;
  }

  async findByPatient(patientId: number) {
    const patient = await this.prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) throw new NotFoundException(`Patient with ID ${patientId} not found`);
    return this.prisma.invoice.findMany({ where: { patientId }, include: invoiceInclude, orderBy: { createdAt: 'desc' } });
  }

  async update(id: number, dto: UpdateInvoiceDto, currentUser: CurrentUser) {
    return this.withRetry(async (tx) => {
      const existing = await tx.invoice.findUnique({ where: { id }, include: { payments: { select: { id: true } }, items: { select: { total: true } } } });
      if (!existing) throw new NotFoundException(`Invoice with ID ${id} not found`);
      if (existing.status === InvoiceStatus.CANCELLED) throw new BadRequestException('Cancelled invoices cannot be edited');
      const patientId = dto.patientId ?? existing.patientId;
      const planId = dto.treatmentPlanId ?? existing.treatmentPlanId;
      const total = dto.totalAmount !== undefined ? this.money(dto.totalAmount, 'totalAmount') : existing.totalAmount;
      const items = this.itemsData(dto.items, total);
      if (dto.items === undefined && existing.items.length > 0) {
        const existingItemTotal = existing.items.reduce((sum, item) => sum.plus(item.total), new Prisma.Decimal(0));
        if (!existingItemTotal.eq(total)) throw new BadRequestException(`Invoice totalAmount must equal existing item sum (${existingItemTotal.toFixed(2)} ETB)`);
      }
      if (existing.payments.length > 0 || existing.paidAmount.gt(0)) {
        if (patientId !== existing.patientId || planId !== existing.treatmentPlanId || !total.eq(existing.totalAmount) || dto.items !== undefined) {
          throw new ConflictException('Cannot change financial fields or items after payments exist');
        }
      }
      const patient = await tx.patient.findUnique({ where: { id: patientId } });
      if (!patient) throw new NotFoundException(`Patient with ID ${patientId} not found`);
      await this.validatePlan(tx, planId, patientId, total, id);
      const updated = await tx.invoice.update({
        where: { id },
        data: {
          patientId,
          treatmentPlanId: planId,
          totalAmount: total,
          notes: dto.notes !== undefined ? dto.notes : existing.notes,
          invoiceDate: dto.invoiceDate ? new Date(dto.invoiceDate) : undefined,
          items: items !== undefined ? { deleteMany: {}, create: items } : undefined,
        },
        include: invoiceInclude,
      });
      await this.auditLogsService.log(currentUser.userId, AuditAction.UPDATE, 'INVOICE', id,
        `Updated invoice ${id}, amount ${total.toFixed(2)} ETB`, undefined, tx);
      return updated;
    });
  }
}
