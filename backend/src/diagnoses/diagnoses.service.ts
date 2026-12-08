import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  AuditAction,
  Role,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

import { CreateDiagnosisDto } from './dto/create-diagnosis.dto';
import { UpdateDiagnosisDto } from './dto/update-diagnosis.dto';

interface CurrentUser {
  userId: number;
  email: string;
  role: Role;
}

@Injectable()
export class DiagnosesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // =====================================================
  // CREATE DIAGNOSIS
  // =====================================================

  async create(
    dto: CreateDiagnosisDto,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Verify appointment
    // ---------------------------------------------------

    const appointment =
      await this.prisma.appointment.findUnique({
        where: {
          id: dto.appointmentId,
        },
        include: {
          patient: {
            include: {
              user: true,
            },
          },
          dentist: {
            include: {
              user: true,
            },
          },
        },
      });

    if (!appointment) {
      throw new NotFoundException(
        `Appointment with ID ${dto.appointmentId} not found`,
      );
    }

    // ---------------------------------------------------
    // Verify appointment patient matches DTO
    // ---------------------------------------------------

    if (
      appointment.patientId !==
      dto.patientId
    ) {
      throw new BadRequestException(
        `Appointment ${dto.appointmentId} does not belong to patient ${dto.patientId}`,
      );
    }

    // ---------------------------------------------------
    // Verify patient exists
    // ---------------------------------------------------

    const patient =
      await this.prisma.patient.findUnique({
        where: {
          id: dto.patientId,
        },
      });

    if (!patient) {
      throw new NotFoundException(
        `Patient with ID ${dto.patientId} not found`,
      );
    }

    // ---------------------------------------------------
    // Verify patient is active
    // ---------------------------------------------------

    if (!patient.isActive) {
      throw new BadRequestException(
        `Cannot create a diagnosis for inactive patient ${dto.patientId}`,
      );
    }

    // ---------------------------------------------------
    // Verify dentist is active
    // ---------------------------------------------------

    if (!appointment.dentist.user.isActive) {
      throw new BadRequestException(
        `Cannot create a diagnosis for an inactive dentist`,
      );
    }

    // ---------------------------------------------------
    // Verify optional dental record
    // ---------------------------------------------------

    if (
      dto.dentalRecordId !==
      undefined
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

      // Dental record must belong to same appointment
      if (
        dentalRecord.appointmentId !==
        dto.appointmentId
      ) {
        throw new BadRequestException(
          `Dental record ${dto.dentalRecordId} does not belong to appointment ${dto.appointmentId}`,
        );
      }

      // Dental record must belong to same patient
      if (
        dentalRecord.patientId !==
        appointment.patientId
      ) {
        throw new BadRequestException(
          `Dental record ${dto.dentalRecordId} does not belong to patient ${appointment.patientId}`,
        );
      }

      // Dental record must belong to same dentist
      if (
        dentalRecord.dentistId !==
        appointment.dentistId
      ) {
        throw new BadRequestException(
          `Dental record ${dto.dentalRecordId} does not belong to dentist ${appointment.dentistId}`,
        );
      }
    }

    // ---------------------------------------------------
    // Create diagnosis
    //
    // Patient and dentist IDs come from the appointment.
    // This prevents inconsistent relationships.
    // ---------------------------------------------------

    const diagnosis =
      await this.prisma.diagnosis.create({
        data: {
          appointmentId:
            appointment.id,

          patientId:
            appointment.patientId,

          dentalRecordId:
            dto.dentalRecordId,

          dentistId:
            appointment.dentistId,

          code:
            dto.code.trim(),

          description:
            dto.description.trim(),

          notes:
            dto.notes?.trim(),
        },

        include: {
          appointment: {
            include: {
              patient: {
                include: {
                  user: true,
                },
              },

              dentist: {
                include: {
                  user: true,
                },
              },
            },
          },

          patient: {
            include: {
              user: true,
            },
          },

          dentalRecord: true,

          dentist: {
            include: {
              user: true,
            },
          },
        },
      });

    // ---------------------------------------------------
    // AUDIT LOG
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.CREATE,
      'DIAGNOSIS',
      diagnosis.id,
      `Created diagnosis ${diagnosis.id} for appointment ${diagnosis.appointmentId}, patient ${diagnosis.patientId}, dentist ${diagnosis.dentistId}`,
    );

    return diagnosis;
  }

  // =====================================================
  // GET ALL DIAGNOSES
  // =====================================================

  async findAll() {
    return this.prisma.diagnosis.findMany({
      include: {
        appointment: {
          include: {
            patient: {
              include: {
                user: true,
              },
            },

            dentist: {
              include: {
                user: true,
              },
            },
          },
        },

        patient: {
          include: {
            user: true,
          },
        },

        dentalRecord: true,

        dentist: {
          include: {
            user: true,
          },
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // GET DIAGNOSIS BY ID
  // =====================================================

  async findOne(id: number) {
    const diagnosis =
      await this.prisma.diagnosis.findUnique({
        where: {
          id,
        },

        include: {
          appointment: {
            include: {
              patient: {
                include: {
                  user: true,
                },
              },

              dentist: {
                include: {
                  user: true,
                },
              },
            },
          },

          patient: {
            include: {
              user: true,
            },
          },

          dentalRecord: true,

          dentist: {
            include: {
              user: true,
            },
          },
        },
      });

    if (!diagnosis) {
      throw new NotFoundException(
        `Diagnosis with ID ${id} not found`,
      );
    }

    return diagnosis;
  }

  // =====================================================
  // GET DIAGNOSES BY PATIENT
  // =====================================================

  async findByPatient(
    patientId: number,
  ) {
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

    return this.prisma.diagnosis.findMany({
      where: {
        patientId,
      },

      include: {
        appointment: {
          include: {
            patient: {
              include: {
                user: true,
              },
            },

            dentist: {
              include: {
                user: true,
              },
            },
          },
        },

        patient: {
          include: {
            user: true,
          },
        },

        dentalRecord: true,

        dentist: {
          include: {
            user: true,
          },
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // UPDATE DIAGNOSIS
  // =====================================================

  async update(
    id: number,
    dto: UpdateDiagnosisDto,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Verify existing diagnosis
    // ---------------------------------------------------

    const existing =
      await this.prisma.diagnosis.findUnique({
        where: {
          id,
        },

        include: {
          appointment: true,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `Diagnosis with ID ${id} not found`,
      );
    }

    // ---------------------------------------------------
    // Verify optional dental record
    // ---------------------------------------------------

    if (
      dto.dentalRecordId !==
      undefined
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

      if (
        dentalRecord.appointmentId !==
        existing.appointmentId
      ) {
        throw new BadRequestException(
          `Dental record ${dto.dentalRecordId} does not belong to appointment ${existing.appointmentId}`,
        );
      }

      if (
        dentalRecord.patientId !==
        existing.patientId
      ) {
        throw new BadRequestException(
          `Dental record ${dto.dentalRecordId} does not belong to patient ${existing.patientId}`,
        );
      }

      if (
        dentalRecord.dentistId !==
        existing.dentistId
      ) {
        throw new BadRequestException(
          `Dental record ${dto.dentalRecordId} does not belong to dentist ${existing.dentistId}`,
        );
      }
    }

    // ---------------------------------------------------
    // Build update data
    // ---------------------------------------------------

    const updateData: {
      dentalRecordId?: number;
      code?: string;
      description?: string;
      notes?: string;
    } = {};

    if (
      dto.dentalRecordId !==
      undefined
    ) {
      updateData.dentalRecordId =
        dto.dentalRecordId;
    }

    if (
      dto.code !==
      undefined
    ) {
      updateData.code =
        dto.code.trim();
    }

    if (
      dto.description !==
      undefined
    ) {
      updateData.description =
        dto.description.trim();
    }

    if (
      dto.notes !==
      undefined
    ) {
      updateData.notes =
        dto.notes.trim();
    }

    // ---------------------------------------------------
    // Update diagnosis
    // ---------------------------------------------------

    const updated =
      await this.prisma.diagnosis.update({
        where: {
          id,
        },

        data: updateData,

        include: {
          appointment: {
            include: {
              patient: {
                include: {
                  user: true,
                },
              },

              dentist: {
                include: {
                  user: true,
                },
              },
            },
          },

          patient: {
            include: {
              user: true,
            },
          },

          dentalRecord: true,

          dentist: {
            include: {
              user: true,
            },
          },
        },
      });

    // ---------------------------------------------------
    // AUDIT LOG
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.UPDATE,
      'DIAGNOSIS',
      id,
      `Updated diagnosis ${id} for appointment ${updated.appointmentId}, patient ${updated.patientId}`,
    );

    return updated;
  }

  // =====================================================
  // DELETE DIAGNOSIS
  // =====================================================

  async remove(
    id: number,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Verify existing diagnosis
    // ---------------------------------------------------

    const existing =
      await this.prisma.diagnosis.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `Diagnosis with ID ${id} not found`,
      );
    }

    // ---------------------------------------------------
    // Delete diagnosis
    // ---------------------------------------------------

    const deleted =
      await this.prisma.diagnosis.delete({
        where: {
          id,
        },
      });

    // ---------------------------------------------------
    // AUDIT LOG
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.DELETE,
      'DIAGNOSIS',
      id,
      `Deleted diagnosis ${id} for appointment ${existing.appointmentId}, patient ${existing.patientId}`,
    );

    return {
      message:
        'Diagnosis successfully deleted',

      deleted,
    };
  }
}

