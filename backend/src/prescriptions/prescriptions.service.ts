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

import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';

interface CurrentUser {
  userId: number;
  email: string;
  role: Role;
}

@Injectable()
export class PrescriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // =====================================================
  // CREATE PRESCRIPTION
  // =====================================================

  async create(
    dto: CreatePrescriptionDto,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Check patient
    // ---------------------------------------------------

    const patient = await this.prisma.patient.findUnique({
      where: {
        id: dto.patientId,
      },
    });

    if (!patient) {
      throw new NotFoundException(
        `Patient with ID ${dto.patientId} not found`,
      );
    }

    if (!patient.isActive) {
      throw new BadRequestException(
        'Cannot create a prescription for an inactive patient',
      );
    }

    // ---------------------------------------------------
    // Check dentist
    // ---------------------------------------------------

    const dentist = await this.prisma.dentist.findUnique({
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
    // Create prescription
    // ---------------------------------------------------

    const prescription =
      await this.prisma.prescription.create({
        data: {
          patientId: dto.patientId,
          dentistId: dto.dentistId,
          medicine: dto.medicine,
          dosage: dto.dosage,
          frequency: dto.frequency,
          duration: dto.duration,
          instructions: dto.instructions,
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

          dentist: {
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
    // Audit log
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.CREATE,
      'PRESCRIPTION',
      prescription.id,
      `Created prescription "${prescription.medicine}" for patient ${prescription.patientId}`,
    );

    return prescription;
  }

  // =====================================================
  // GET ALL PRESCRIPTIONS
  // =====================================================

  async findAll() {
    return this.prisma.prescription.findMany({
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

        dentist: {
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

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // GET PRESCRIPTION BY ID
  // =====================================================

  async findOne(id: number) {
    const prescription =
      await this.prisma.prescription.findUnique({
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

          dentist: {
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

    if (!prescription) {
      throw new NotFoundException(
        `Prescription with ID ${id} not found`,
      );
    }

    return prescription;
  }

  // =====================================================
  // GET PRESCRIPTIONS BY PATIENT
  // =====================================================

  async findByPatient(patientId: number) {
    // ---------------------------------------------------
    // Check patient
    // ---------------------------------------------------

    const patient = await this.prisma.patient.findUnique({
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
    // Get prescriptions
    // ---------------------------------------------------

    return this.prisma.prescription.findMany({
      where: {
        patientId,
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

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // UPDATE PRESCRIPTION
  // =====================================================

  async update(
    id: number,
    dto: UpdatePrescriptionDto,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Check prescription
    // ---------------------------------------------------

    const existing =
      await this.prisma.prescription.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `Prescription with ID ${id} not found`,
      );
    }

    // ---------------------------------------------------
    // Update prescription
    // ---------------------------------------------------

    const updatedPrescription =
      await this.prisma.prescription.update({
        where: {
          id,
        },

        data: {
          medicine: dto.medicine,
          dosage: dto.dosage,
          frequency: dto.frequency,
          duration: dto.duration,
          instructions: dto.instructions,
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

          dentist: {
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
    // Audit log
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.UPDATE,
      'PRESCRIPTION',
      id,
      `Updated prescription "${updatedPrescription.medicine}"`,
    );

    return updatedPrescription;
  }
}