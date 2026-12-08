import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  AuditAction,
  Role,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

import { CreateMedicalHistoryDto } from './dto/create-medical-history.dto';
import { UpdateMedicalHistoryDto } from './dto/update-medical-history.dto';

interface CurrentUser {
  userId: number;
  email: string;
  role: Role;
}

@Injectable()
export class MedicalHistoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // =====================================================
  // CREATE MEDICAL HISTORY
  // =====================================================

  async create(
    createMedicalHistoryDto: CreateMedicalHistoryDto,
    currentUser: CurrentUser,
  ) {
    const {
      patientId,
      condition,
      description,
      diagnosedDate,
    } = createMedicalHistoryDto;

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
    // Create medical history
    // ---------------------------------------------------

    const medicalHistory =
      await this.prisma.medicalHistory.create({
        data: {
          patientId,
          condition,
          description,
          diagnosedDate: diagnosedDate
            ? new Date(diagnosedDate)
            : undefined,
        },

        include: {
          patient: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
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
      'MEDICAL_HISTORY',
      medicalHistory.id,
      `Created medical history for patient ${patientId}`,
    );

    return medicalHistory;
  }

  // =====================================================
  // GET ALL MEDICAL HISTORY
  // =====================================================

  async findAll() {
    return this.prisma.medicalHistory.findMany({
      include: {
        patient: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                phone: true,
              },
            },
          },
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // GET MEDICAL HISTORY BY ID
  // =====================================================

  async findOne(id: number) {
    const history =
      await this.prisma.medicalHistory.findUnique({
        where: {
          id,
        },

        include: {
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
        },
      });

    if (!history) {
      throw new NotFoundException(
        `Medical history with ID ${id} not found`,
      );
    }

    return history;
  }

  // =====================================================
  // GET MEDICAL HISTORY BY PATIENT
  // =====================================================

  async findByPatient(patientId: number) {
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

    return this.prisma.medicalHistory.findMany({
      where: {
        patientId,
      },

      orderBy: {
        diagnosedDate: 'desc',
      },
    });
  }

  // =====================================================
  // UPDATE MEDICAL HISTORY
  // =====================================================

  async update(
    id: number,
    updateMedicalHistoryDto: UpdateMedicalHistoryDto,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Check existing record
    // ---------------------------------------------------

    const existing =
      await this.prisma.medicalHistory.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `Medical history with ID ${id} not found`,
      );
    }

    const {
      condition,
      description,
      diagnosedDate,
    } = updateMedicalHistoryDto;

    // ---------------------------------------------------
    // Update medical history
    // ---------------------------------------------------

    const updatedHistory =
      await this.prisma.medicalHistory.update({
        where: {
          id,
        },

        data: {
          condition,
          description,
          diagnosedDate: diagnosedDate
            ? new Date(diagnosedDate)
            : undefined,
        },

        include: {
          patient: true,
        },
      });

    // ---------------------------------------------------
    // AUDIT LOG
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.UPDATE,
      'MEDICAL_HISTORY',
      id,
      `Updated medical history record ${id} for patient ${existing.patientId}`,
    );

    return updatedHistory;
  }

  // =====================================================
  // DELETE MEDICAL HISTORY
  // =====================================================

  async remove(
    id: number,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Check existing record
    // ---------------------------------------------------

    const existing =
      await this.prisma.medicalHistory.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `Medical history with ID ${id} not found`,
      );
    }

    // ---------------------------------------------------
    // Delete
    // ---------------------------------------------------

    const deletedHistory =
      await this.prisma.medicalHistory.delete({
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
      'MEDICAL_HISTORY',
      id,
      `Deleted medical history record ${id} for patient ${existing.patientId}`,
    );

    return deletedHistory;
  }
}
