import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";

import {
  AuditAction,
  InvoiceStatus,
  Prisma,
  Role,
  TreatmentPlanStatus,
} from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { AuditLogsService } from "../audit-logs/audit-logs.service";

import { CreateTreatmentPlanDto } from "./dto/create-treatment-plan.dto";
import { UpdateTreatmentPlanDto } from "./dto/update-treatment-plan.dto";

interface CurrentUser {
  userId: number;
  email: string;
  role: Role;
}

@Injectable()
export class TreatmentPlansService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // Billing budget = plan total minus all non-cancelled invoice totals.
  // This is billable capacity, NOT the unpaid invoice balance.
  async calculateTreatmentPlanBudget(id: number) {
    const plan = await this.prisma.treatmentPlan.findUnique({
      where: { id },
      select: { id: true, totalCost: true, status: true },
    });
    if (!plan) throw new NotFoundException(`Treatment plan with ID ${id} not found`);
    const aggregate = await this.prisma.invoice.aggregate({
      where: { treatmentPlanId: id, status: { not: InvoiceStatus.CANCELLED } },
      _sum: { totalAmount: true },
    });
    const invoicedAmount = aggregate._sum.totalAmount ?? new Prisma.Decimal(0);
    const remainingAmount = plan.totalCost.minus(invoicedAmount);
    return {
      treatmentPlanId: id,
      status: plan.status,
      totalCost: plan.totalCost,
      invoicedAmount,
      remainingAmount,
      canInvoice: plan.status === TreatmentPlanStatus.ACTIVE && remainingAmount.gt(0),
    };
  }

  private async withRetry<T>(work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await this.prisma.$transaction(work, {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034' && attempt < 4) continue;
        throw error;
      }
    }
    throw new ConflictException('Transaction could not complete; please retry');
  }

  // =====================================================
  // CREATE TREATMENT PLAN
  // =====================================================

  async create(
    dto: CreateTreatmentPlanDto,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Check appointment exists, and pull patient off it.
    // patientId is intentionally NOT taken from the DTO --
    // it's derived from the appointment so a treatment plan
    // can never end up pointing at a different patient than
    // the visit it claims to belong to.
    // ---------------------------------------------------

    const appointment =
      await this.prisma.appointment.findUnique({
        where: {
          id: dto.appointmentId,
        },
        include: {
          patient: true,
        },
      });

    if (!appointment) {
      throw new NotFoundException(
        `Appointment with ID ${dto.appointmentId} not found`,
      );
    }

    const patient = appointment.patient;

    // ---------------------------------------------------
    // Check patient is active
    // ---------------------------------------------------

    if (!patient.isActive) {
      throw new NotFoundException(
        "Cannot create a treatment plan for an inactive patient",
      );
    }

    // ---------------------------------------------------
    // Validate total cost
    // ---------------------------------------------------

    const totalCost =
      dto.totalCost ?? 0;

    if (
      !Number.isFinite(
        Number(totalCost),
      )
    ) {
      throw new BadRequestException(
        "Treatment plan total cost must be a valid number.",
      );
    }

    if (
      Number(totalCost) < 0
    ) {
      throw new BadRequestException(
        "Treatment plan total cost cannot be negative.",
      );
    }

    // ---------------------------------------------------
    // Create treatment plan
    // ---------------------------------------------------

    const treatmentPlan =
      await this.prisma.treatmentPlan.create({
        data: {
          appointmentId:
            appointment.id,

          patientId:
            patient.id,

          name:
            dto.name,

          description:
            dto.description,

          status:
            dto.status ??
            TreatmentPlanStatus.ACTIVE,

          totalCost:
            totalCost,
        },

        include: {
          appointment: true,

          patient: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },

          treatments: true,
        },
      });

    // ---------------------------------------------------
    // Audit log
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.CREATE,
      "TREATMENT_PLAN",
      treatmentPlan.id,
      `Created treatment plan "${treatmentPlan.name}" for patient ${treatmentPlan.patientId} (appointment ${treatmentPlan.appointmentId})`,
    );

    return treatmentPlan;
  }

  // =====================================================
  // GET ALL TREATMENT PLANS
  // =====================================================

  async findAll() {
    const treatmentPlans =
      await this.prisma.treatmentPlan.findMany({
        include: {
          appointment: true,

          patient: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },

          treatments: true,
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    return treatmentPlans;
  }

  // =====================================================
  // GET TREATMENT PLAN BY ID
  // =====================================================

  async findOne(id: number) {
    const treatmentPlan =
      await this.prisma.treatmentPlan.findUnique({
        where: {
          id,
        },

        include: {
          appointment: true,

          patient: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },

          treatments: {
            include: {
              dentist: {
                include: {
                  user: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

    if (!treatmentPlan) {
      throw new NotFoundException(
        `Treatment plan with ID ${id} not found`,
      );
    }

    return treatmentPlan;
  }

  // =====================================================
  // GET TREATMENT PLANS BY PATIENT
  // =====================================================

  async findByPatient(
    patientId: number,
  ) {
    // ---------------------------------------------------
    // Check patient
    // ---------------------------------------------------

    const patient =
      await this.prisma.patient.findUnique({
        where: {
          id: patientId,
        },
      });

    if (!patient) {
      throw new NotFoundException(
        `Patient with ID ${patientId} not found`,
      );
    }

    // ---------------------------------------------------
    // Get treatment plans
    // ---------------------------------------------------

    return this.prisma.treatmentPlan.findMany({
      where: {
        patientId,
      },

      include: {
        appointment: true,

        patient: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },

        treatments: true,
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  }

  // =====================================================
  // GET TREATMENT PLANS BY APPOINTMENT
  // =====================================================

  async findByAppointment(
    appointmentId: number,
  ) {
    const appointment =
      await this.prisma.appointment.findUnique({
        where: {
          id: appointmentId,
        },
      });

    if (!appointment) {
      throw new NotFoundException(
        `Appointment with ID ${appointmentId} not found`,
      );
    }

    return this.prisma.treatmentPlan.findMany({
      where: {
        appointmentId,
      },

      include: {
        patient: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },

        treatments: true,
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  }

  // =====================================================
  // UPDATE TREATMENT PLAN
  // =====================================================

  async update(
    id: number,
    dto: UpdateTreatmentPlanDto,
    currentUser: CurrentUser,
  ) {
    return this.withRetry(async (tx) => {
      const existing = await tx.treatmentPlan.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException(`Treatment plan with ID ${id} not found`);

      const totalCost = dto.totalCost !== undefined
        ? new Prisma.Decimal(dto.totalCost)
        : existing.totalCost;
      if (!totalCost.isFinite() || totalCost.lt(0) || totalCost.decimalPlaces() > 2) {
        throw new BadRequestException('Total cost must be non-negative with at most two decimal places');
      }
      const treatmentTotals = await tx.treatment.aggregate({
        where: { treatmentPlanId: id }, _sum: { cost: true },
      });
      const allocated = treatmentTotals._sum.cost ?? new Prisma.Decimal(0);
      const invoiceTotals = await tx.invoice.aggregate({
        where: { treatmentPlanId: id, status: { not: InvoiceStatus.CANCELLED } },
        _sum: { totalAmount: true },
      });
      const invoiced = invoiceTotals._sum.totalAmount ?? new Prisma.Decimal(0);
      if (totalCost.lt(allocated)) {
        throw new BadRequestException(`Total cost cannot be below allocated treatments (${allocated.toFixed(2)} ETB)`);
      }
      if (totalCost.lt(invoiced)) {
        throw new BadRequestException(`Total cost cannot be below active invoice totals (${invoiced.toFixed(2)} ETB)`);
      }
      // Existing invoice commitments remain valid even when a plan is completed.
      // Cancelled plans must not retain active invoices; cancel/settle invoices separately first.
      if (dto.status === TreatmentPlanStatus.CANCELLED && invoiced.gt(0)) {
        throw new ConflictException('Cannot cancel a treatment plan with non-cancelled invoices');
      }
      const updated = await tx.treatmentPlan.update({
        where: { id },
        data: {
          ...(dto.name !== undefined && { name: dto.name }),
          ...(dto.description !== undefined && { description: dto.description }),
          ...(dto.status !== undefined && { status: dto.status }),
          ...(dto.totalCost !== undefined && { totalCost }),
        },
        include: {
          appointment: true,
          patient: { include: { user: { select: { id: true, firstName: true, lastName: true } } } },
          treatments: true,
        },
      });
      await this.auditLogsService.log(
        currentUser.userId, AuditAction.UPDATE, 'TREATMENT_PLAN', id,
        `Updated treatment plan "${updated.name}" for patient ${updated.patientId}`,
        undefined, tx,
      );
      return updated;
    });
  }

  // =====================================================
  // DELETE TREATMENT PLAN
  // ADMIN / DENTIST
  // =====================================================

  async remove(
    id: number,
    currentUser: CurrentUser,
  ) {
    return this.withRetry(async (tx) => {
      const existing = await tx.treatmentPlan.findUnique({
        where: { id },
        include: { treatments: { select: { id: true } }, invoices: { select: { id: true } } },
      });
      if (!existing) throw new NotFoundException(`Treatment plan with ID ${id} not found`);
      if (existing.treatments.length > 0) {
        throw new ConflictException(`Cannot delete treatment plan with ${existing.treatments.length} treatment(s)`);
      }
      if (existing.invoices.length > 0) {
        throw new ConflictException(`Cannot delete treatment plan with ${existing.invoices.length} invoice(s), including cancelled invoices`);
      }
      const deleted = await tx.treatmentPlan.delete({ where: { id } });
      await this.auditLogsService.log(
        currentUser.userId, AuditAction.DELETE, 'TREATMENT_PLAN', id,
        `Deleted treatment plan "${existing.name}" for patient ${existing.patientId}`,
        undefined, tx,
      );
      return deleted;
    });
  }
}
