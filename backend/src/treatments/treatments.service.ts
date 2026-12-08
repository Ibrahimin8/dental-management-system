import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  Role,
  TreatmentStatus,
} from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { AuditLogsService } from "../audit-logs/audit-logs.service";

import { CreateTreatmentDto } from "./dto/create-treatment.dto";
import { UpdateTreatmentDto } from "./dto/update-treatment.dto";

@Injectable()
export class TreatmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // =====================================================
  // CREATE TREATMENT
  // =====================================================

  async create(
    dto: CreateTreatmentDto,
    currentUser?: any,
  ) {
    // ---------------------------------------------------
    // Verify dentist
    // ---------------------------------------------------

    const dentist =
      await this.prisma.dentist.findUnique({
        where: {
          id: dto.dentistId,
        },
      });

    if (!dentist) {
      throw new NotFoundException(
        `Dentist with ID ${dto.dentistId} not found`,
      );
    }

    // ---------------------------------------------------
    // Verify dental record if supplied
    // ---------------------------------------------------

    let dentalRecord: {
      id: number;
      patientId: number;
    } | null = null;

    if (dto.dentalRecordId) {
      dentalRecord =
        await this.prisma.dentalRecord.findUnique({
          where: {
            id: dto.dentalRecordId,
          },

          select: {
            id: true,
            patientId: true,
          },
        });

      if (!dentalRecord) {
        throw new NotFoundException(
          `Dental record with ID ${dto.dentalRecordId} not found`,
        );
      }
    }

    // ---------------------------------------------------
    // Verify treatment plan
    // ---------------------------------------------------

    let treatmentPlan: {
      id: number;
      patientId: number;
      totalCost: any;
      status: any;
    } | null = null;

    if (dto.treatmentPlanId) {
      treatmentPlan =
        await this.prisma.treatmentPlan.findUnique({
          where: {
            id: dto.treatmentPlanId,
          },

          select: {
            id: true,
            patientId: true,
            totalCost: true,
            status: true,
          },
        });

      if (!treatmentPlan) {
        throw new NotFoundException(
          `Treatment plan with ID ${dto.treatmentPlanId} not found`,
        );
      }

      // -------------------------------------------------
      // Verify dental record and treatment plan belong
      // to the same patient
      // -------------------------------------------------

      if (
        dentalRecord &&
        dentalRecord.patientId !== treatmentPlan.patientId
      ) {
        throw new BadRequestException(
          "The dental record and treatment plan belong to different patients.",
        );
      }

      // -------------------------------------------------
      // Check treatment plan status
      // -------------------------------------------------

      if (treatmentPlan.status === "CANCELLED") {
        throw new BadRequestException(
          "Cannot add a treatment to a cancelled treatment plan.",
        );
      }

      // -------------------------------------------------
      // IMPORTANT:
      //
      // Calculate current treatment total for this plan.
      // -------------------------------------------------

      const aggregate =
        await this.prisma.treatment.aggregate({
          where: {
            treatmentPlanId: dto.treatmentPlanId,
          },

          _sum: {
            cost: true,
          },
        });

      const existingTreatmentTotal =
        Number(aggregate._sum.cost ?? 0);

      const planAmount =
        Number(treatmentPlan.totalCost);

      const newTreatmentCost =
        Number(dto.cost);

      if (!Number.isFinite(newTreatmentCost)) {
        throw new BadRequestException(
          "Treatment cost must be a valid number.",
        );
      }

      if (newTreatmentCost < 0) {
        throw new BadRequestException(
          "Treatment cost cannot be negative.",
        );
      }

      const newAllocatedTotal =
        existingTreatmentTotal +
        newTreatmentCost;

      const remainingBefore =
        Math.max(
          planAmount -
            existingTreatmentTotal,
          0,
        );

      // -------------------------------------------------
      // Budget control
      // -------------------------------------------------

      if (
        newAllocatedTotal >
        planAmount
      ) {
        throw new BadRequestException(
          `Treatment cost exceeds the treatment plan amount. ` +
          `Plan amount: ${planAmount.toFixed(2)}, ` +
          `Existing treatments: ${existingTreatmentTotal.toFixed(2)}, ` +
          `Requested treatment: ${newTreatmentCost.toFixed(2)}, ` +
          `Remaining amount: ${remainingBefore.toFixed(2)}.`,
        );
      }
    }

    // ---------------------------------------------------
    // Create treatment
    // ---------------------------------------------------

    const treatment =
      await this.prisma.treatment.create({
        data: {
          dentalRecordId:
            dto.dentalRecordId,

          treatmentPlanId:
            dto.treatmentPlanId,

          dentistId:
            dto.dentistId,

          name:
            dto.name,

          description:
            dto.description,

          cost:
            dto.cost,

          status:
            dto.status ??
            TreatmentStatus.PLANNED,

          performedAt:
            dto.performedAt
              ? new Date(dto.performedAt)
              : undefined,
        },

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

          dentalRecord: true,

          treatmentPlan: true,
        },
      });

    // ---------------------------------------------------
    // Audit log
    // ---------------------------------------------------

    await this.auditLogsService.create({
      userId:
        currentUser?.id ??
        currentUser?.userId ??
        null,

      action: "CREATE",

      entity: "Treatment",

      entityId:
        treatment.id,

      description:
        `Created treatment "${treatment.name}" (ID: ${treatment.id})`,
    });

    return treatment;
  }

  // =====================================================
  // GET ALL TREATMENTS
  // =====================================================

  async findAll() {
    return this.prisma.treatment.findMany({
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

        dentalRecord: true,

        treatmentPlan: true,
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  }

  // =====================================================
  // GET TREATMENT BY ID
  // =====================================================

  async findOne(id: number) {
    const treatment =
      await this.prisma.treatment.findUnique({
        where: {
          id,
        },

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

          dentalRecord: true,

          treatmentPlan: true,
        },
      });

    if (!treatment) {
      throw new NotFoundException(
        `Treatment with ID ${id} not found`,
      );
    }

    return treatment;
  }

  // =====================================================
  // GET TREATMENTS BY TREATMENT PLAN
  // =====================================================

  async findByPlan(
    treatmentPlanId: number,
  ) {
    // ---------------------------------------------------
    // Check treatment plan
    // ---------------------------------------------------

    const treatmentPlan =
      await this.prisma.treatmentPlan.findUnique({
        where: {
          id: treatmentPlanId,
        },
      });

    if (!treatmentPlan) {
      throw new NotFoundException(
        `Treatment plan with ID ${treatmentPlanId} not found`,
      );
    }

    // ---------------------------------------------------
    // Get treatments
    // ---------------------------------------------------

    return this.prisma.treatment.findMany({
      where: {
        treatmentPlanId,
      },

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

        dentalRecord: true,

        treatmentPlan: true,
      },

      orderBy: {
        createdAt: "asc",
      },
    });
  }

  // =====================================================
  // UPDATE TREATMENT
  // =====================================================

  async update(
    id: number,
    dto: UpdateTreatmentDto,
    currentUser?: any,
  ) {
    // ---------------------------------------------------
    // Find existing treatment
    // ---------------------------------------------------

    const existingTreatment =
      await this.prisma.treatment.findUnique({
        where: {
          id,
        },

        include: {
          treatmentPlan: true,
        },
      });

    if (!existingTreatment) {
      throw new NotFoundException(
        `Treatment with ID ${id} not found`,
      );
    }

    // ---------------------------------------------------
    // Prevent cancelled treatment reactivation
    // ---------------------------------------------------

    if (
      existingTreatment.status ===
        TreatmentStatus.CANCELLED &&
      dto.status &&
      dto.status !==
        TreatmentStatus.CANCELLED
    ) {
      throw new BadRequestException(
        "A cancelled treatment cannot be reactivated.",
      );
    }

    // ---------------------------------------------------
    // Verify dentist if being reassigned
    // ---------------------------------------------------

    if (dto.dentistId !== undefined) {
      const dentist =
        await this.prisma.dentist.findUnique({
          where: {
            id: dto.dentistId,
          },
        });

      if (!dentist) {
        throw new NotFoundException(
          `Dentist with ID ${dto.dentistId} not found`,
        );
      }
    }

    // ---------------------------------------------------
    // Verify dental record if being reassigned
    // (null clears it, so only look up when it's a
    // positive id)
    // ---------------------------------------------------

    if (
      dto.dentalRecordId !== undefined &&
      dto.dentalRecordId !== null
    ) {
      const dentalRecord =
        await this.prisma.dentalRecord.findUnique({
          where: {
            id: dto.dentalRecordId,
          },
        });

      if (!dentalRecord) {
        throw new NotFoundException(
          `Dental record with ID ${dto.dentalRecordId} not found`,
        );
      }
    }

    // ---------------------------------------------------
    // Determine the final treatment cost
    // ---------------------------------------------------

    const newTreatmentCost =
      dto.cost !== undefined
        ? Number(dto.cost)
        : Number(existingTreatment.cost);

    if (!Number.isFinite(newTreatmentCost)) {
      throw new BadRequestException(
        "Treatment cost must be a valid number.",
      );
    }

    if (newTreatmentCost < 0) {
      throw new BadRequestException(
        "Treatment cost cannot be negative.",
      );
    }

    // ---------------------------------------------------
    // Determine the effective treatment plan after this
    // update. dto.treatmentPlanId === undefined means
    // "leave as-is"; null means "detach from any plan".
    // ---------------------------------------------------

    const effectiveTreatmentPlanId =
      dto.treatmentPlanId !== undefined
        ? dto.treatmentPlanId
        : existingTreatment.treatmentPlanId;

    // ---------------------------------------------------
    // If this treatment will belong to a plan (same one
    // as before, or a newly assigned one), enforce that
    // plan's budget.
    // ---------------------------------------------------

    if (effectiveTreatmentPlanId) {
      const treatmentPlan =
        await this.prisma.treatmentPlan.findUnique({
          where: {
            id: effectiveTreatmentPlanId,
          },

          select: {
            id: true,
            totalCost: true,
            status: true,
          },
        });

      if (!treatmentPlan) {
        throw new NotFoundException(
          `Treatment plan with ID ${effectiveTreatmentPlanId} not found`,
        );
      }

      if (
        treatmentPlan.status === "CANCELLED" &&
        dto.status !==
          TreatmentStatus.CANCELLED
      ) {
        throw new BadRequestException(
          "Cannot modify a treatment in a cancelled treatment plan.",
        );
      }

      // -------------------------------------------------
      // Get all treatment costs already allocated to that
      // plan, excluding this treatment itself (whether it
      // was already on that plan or is moving onto it).
      // -------------------------------------------------

      const aggregate =
        await this.prisma.treatment.aggregate({
          where: {
            treatmentPlanId:
              effectiveTreatmentPlanId,

            NOT: {
              id,
            },
          },

          _sum: {
            cost: true,
          },
        });

      const otherTreatmentsTotal =
        Number(aggregate._sum.cost ?? 0);

      const planAmount =
        Number(treatmentPlan.totalCost);

      const newAllocatedTotal =
        otherTreatmentsTotal +
        newTreatmentCost;

      const remainingBefore =
        Math.max(
          planAmount -
            otherTreatmentsTotal,
          0,
        );

      // -------------------------------------------------
      // Budget control
      // -------------------------------------------------

      if (
        newAllocatedTotal >
        planAmount
      ) {
        throw new BadRequestException(
          `Updated treatment cost exceeds the treatment plan amount. ` +
          `Plan amount: ${planAmount.toFixed(2)}, ` +
          `Other treatments: ${otherTreatmentsTotal.toFixed(2)}, ` +
          `New treatment cost: ${newTreatmentCost.toFixed(2)}, ` +
          `Remaining amount: ${remainingBefore.toFixed(2)}.`,
        );
      }
    }

    // ---------------------------------------------------
    // Update treatment
    // ---------------------------------------------------

    const treatment =
      await this.prisma.treatment.update({
        where: {
          id,
        },

        data: {
          ...(dto.dentistId !== undefined && {
            dentistId: dto.dentistId,
          }),

          ...(dto.dentalRecordId !== undefined && {
            dentalRecordId:
              dto.dentalRecordId,
          }),

          ...(dto.treatmentPlanId !== undefined && {
            treatmentPlanId:
              dto.treatmentPlanId,
          }),

          ...(dto.name !== undefined && {
            name: dto.name,
          }),

          ...(dto.description !== undefined && {
            description:
              dto.description,
          }),

          ...(dto.cost !== undefined && {
            cost: dto.cost,
          }),

          ...(dto.status !== undefined && {
            status: dto.status,
          }),

          ...(dto.performedAt !== undefined && {
            performedAt:
              dto.performedAt
                ? new Date(dto.performedAt)
                : null,
          }),
        },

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

          dentalRecord: true,

          treatmentPlan: true,
        },
      });

    // ---------------------------------------------------
    // Audit log
    // ---------------------------------------------------

    await this.auditLogsService.create({
      userId:
        currentUser?.id ??
        currentUser?.userId ??
        null,

      action: "UPDATE",

      entity: "Treatment",

      entityId:
        treatment.id,

      description:
        `Updated treatment "${treatment.name}" (ID: ${treatment.id})`,
    });

    return treatment;
  }

  // =====================================================
  // DELETE TREATMENT
  // =====================================================

  async remove(
    id: number,
    currentUser?: any,
  ) {
    // ---------------------------------------------------
    // Find treatment
    // ---------------------------------------------------

    const treatment =
      await this.prisma.treatment.findUnique({
        where: {
          id,
        },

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

          dentalRecord: true,

          treatmentPlan: true,
        },
      });

    if (!treatment) {
      throw new NotFoundException(
        `Treatment with ID ${id} not found`,
      );
    }

    // ---------------------------------------------------
    // Completed treatments require ADMIN
    // ---------------------------------------------------

    if (
      treatment.status ===
        TreatmentStatus.COMPLETED &&
      currentUser?.role !==
        Role.ADMIN &&
      currentUser?.role !==
        "ADMIN"
    ) {
      throw new BadRequestException(
        "Completed treatments can only be deleted by an administrator.",
      );
    }

    // ---------------------------------------------------
    // Delete treatment
    // ---------------------------------------------------

    const deletedTreatment =
      await this.prisma.treatment.delete({
        where: {
          id,
        },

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

          dentalRecord: true,

          treatmentPlan: true,
        },
      });

    // ---------------------------------------------------
    // Audit log
    // ---------------------------------------------------

    await this.auditLogsService.create({
      userId:
        currentUser?.id ??
        currentUser?.userId ??
        null,

      action: "DELETE",

      entity: "Treatment",

      entityId:
        id,

      description:
        `Deleted treatment "${treatment.name}" (ID: ${id})`,
    });

    return deletedTreatment;
  }
}