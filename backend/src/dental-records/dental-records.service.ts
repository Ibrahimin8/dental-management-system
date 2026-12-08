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

import { CreateDentalRecordDto } from './dto/create-dental-record.dto';
import { UpdateDentalRecordDto } from './dto/update-dental-record.dto';

interface CurrentUser {
  userId: number;
  email: string;
  role: Role;
}

@Injectable()
export class DentalRecordsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // =====================================================
  // CREATE DENTAL RECORD
  // =====================================================

  async create(
    dto: CreateDentalRecordDto,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Verify patient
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
    // Smart Lookup:
    // Check by Dentist profile ID first,
    // then fallback to userId if needed
    // ---------------------------------------------------

    let dentist =
      await this.prisma.dentist.findUnique({
        where: {
          id: dto.dentistId,
        },
      });

    if (!dentist) {
      dentist =
        await this.prisma.dentist.findFirst({
          where: {
            userId: dto.dentistId,
          },
        });
    }

    if (!dentist) {
      throw new NotFoundException(
        `Dentist with ID ${dto.dentistId} not found`,
      );
    }

    // ---------------------------------------------------
    // Verify appointment
    // ---------------------------------------------------

    const appointment =
      await this.prisma.appointment.findUnique({
        where: {
          id: dto.appointmentId,
        },
      });

    if (!appointment) {
      throw new NotFoundException(
        `Appointment with ID ${dto.appointmentId} not found`,
      );
    }

    // ---------------------------------------------------
    // Verify appointment belongs to patient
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
    // Verify appointment belongs to dentist
    // ---------------------------------------------------

    if (
      appointment.dentistId !== dentist.id
    ) {
      throw new BadRequestException(
        `Appointment ${dto.appointmentId} does not belong to dentist ${dentist.id}`,
      );
    }

    // ---------------------------------------------------
    // Create dental record
    // ---------------------------------------------------

    const record =
      await this.prisma.dentalRecord.create({
        data: {
          appointmentId:
            dto.appointmentId,

          patientId:
            dto.patientId,

          dentistId:
            dentist.id,

          toothNumber:
            dto.toothNumber,

          examination:
            dto.examination,

          diagnosis:
            dto.diagnosis,

          clinicalNotes:
            dto.clinicalNotes,
        },

        include: {
          appointment: true,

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

          treatments: true,

          diagnoses: true,
        },
      });

    // ---------------------------------------------------
    // AUDIT LOG
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.CREATE,
      'DENTAL_RECORD',
      record.id,
      `Created dental record ${record.id} for patient ${record.patientId}, dentist ${record.dentistId}, appointment ${record.appointmentId}`,
    );

    return record;
  }

  // =====================================================
  // GET ALL DENTAL RECORDS
  // =====================================================

  async findAll() {
    return this.prisma.dentalRecord.findMany({
      include: {
        appointment: true,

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

        treatments: true,

        diagnoses: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // GET DENTAL RECORD BY ID
  // =====================================================

  async findOne(id: number) {
    const record =
      await this.prisma.dentalRecord.findUnique({
        where: {
          id,
        },

        include: {
          appointment: true,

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

          treatments: true,

          diagnoses: true,
        },
      });

    if (!record) {
      throw new NotFoundException(
        `Dental record with ID ${id} not found`,
      );
    }

    return record;
  }

  // =====================================================
  // GET DENTAL RECORDS BY PATIENT
  // =====================================================

  async findByPatient(
    patientId: number,
  ) {
    const patient =
      await this.prisma.patient.findUnique({
        where: {
          id: patientId,
        },

        include: {
          user: true,
        },
      });

    if (!patient) {
      throw new NotFoundException(
        `Patient with ID ${patientId} not found`,
      );
    }

    return this.prisma.dentalRecord.findMany({
      where: {
        patientId,
      },

      include: {
        appointment: true,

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

        treatments: true,

        diagnoses: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // GET DENTAL RECORDS BY DENTIST
  // =====================================================

  async findByDentist(
    dentistId: number,
  ) {
    // ---------------------------------------------------
    // Smart Lookup:
    // Check by Dentist profile ID first,
    // then fallback to userId
    // ---------------------------------------------------

    let dentist =
      await this.prisma.dentist.findUnique({
        where: {
          id: dentistId,
        },
      });

    if (!dentist) {
      dentist =
        await this.prisma.dentist.findFirst({
          where: {
            userId: dentistId,
          },
        });
    }

    if (!dentist) {
      throw new NotFoundException(
        `Dentist with ID ${dentistId} not found`,
      );
    }

    return this.prisma.dentalRecord.findMany({
      where: {
        dentistId: dentist.id,
      },

      include: {
        appointment: true,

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

        treatments: true,

        diagnoses: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // UPDATE DENTAL RECORD
  // =====================================================

  async update(
    id: number,
    dto: UpdateDentalRecordDto,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Verify existing record
    // ---------------------------------------------------

    const existing =
      await this.prisma.dentalRecord.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `Dental record with ID ${id} not found`,
      );
    }

    // ---------------------------------------------------
    // Update only editable clinical fields
    // ---------------------------------------------------

    const updatedRecord =
      await this.prisma.dentalRecord.update({
        where: {
          id,
        },

        data: {
          toothNumber:
            dto.toothNumber,

          examination:
            dto.examination,

          diagnosis:
            dto.diagnosis,

          clinicalNotes:
            dto.clinicalNotes,
        },

        include: {
          appointment: true,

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

          treatments: true,

          diagnoses: true,
        },
      });

    // ---------------------------------------------------
    // AUDIT LOG
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.UPDATE,
      'DENTAL_RECORD',
      id,
      `Updated dental record ${id} for patient ${updatedRecord.patientId}`,
    );

    return updatedRecord;
  }

  // =====================================================
  // DELETE DENTAL RECORD
  // =====================================================

  async remove(
    id: number,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Verify existing record
    // ---------------------------------------------------

    const existing =
      await this.prisma.dentalRecord.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `Dental record with ID ${id} not found`,
      );
    }

    // ---------------------------------------------------
    // Delete dental record
    // ---------------------------------------------------

    const deletedRecord =
      await this.prisma.dentalRecord.delete({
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
      'DENTAL_RECORD',
      id,
      `Deleted dental record ${id} for patient ${existing.patientId}`,
    );

    return deletedRecord;
  }
}

