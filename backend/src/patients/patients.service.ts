import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { Role } from '@prisma/client';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Generate the next patient number.
   *
   * Example:
   * PAT-000001
   * PAT-000002
   * PAT-000003
   */
  private async generatePatientNumber(): Promise<string> {
    const lastPatient = await this.prisma.patient.findFirst({
      orderBy: {
        id: 'desc',
      },
      select: {
        id: true,
      },
    });

    const nextNumber = (lastPatient?.id ?? 0) + 1;

    return `PAT-${String(nextNumber).padStart(6, '0')}`;
  }

  /**
   * Create patient
   */
  async create(dto: CreatePatientDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: dto.email,
      },
    });

    if (existingUser) {
      throw new ConflictException(
        'A user with this email already exists.',
      );
    }

    const patientNumber = await this.generatePatientNumber();

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
          email: dto.email,
          phone: dto.phone,
          passwordHash: '',
          role: Role.PATIENT,
        },
      });

      const patient = await tx.patient.create({
        data: {
          userId: user.id,
          patientNumber,

          dateOfBirth: dto.dateOfBirth
            ? new Date(dto.dateOfBirth)
            : undefined,

          gender: dto.gender,
          address: dto.address,
          city: dto.city,
          emergencyContact: dto.emergencyContact,
          emergencyPhone: dto.emergencyPhone,
          bloodType: dto.bloodType,
          allergies: dto.allergies,
          occupation: dto.occupation,
          notes: dto.notes,
        },

        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
              role: true,
              isActive: true,
            },
          },
        },
      });

      return patient;
    });

    return result;
  }

  /**
   * Get all patients
   */
  async findAll() {
    return this.prisma.patient.findMany({
      orderBy: {
        id: 'desc',
      },

      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            role: true,
            isActive: true,
          },
        },
      },
    });
  }

  /**
   * Get one patient
   */
  async findOne(id: number) {
    const patient = await this.prisma.patient.findUnique({
      where: {
        id,
      },

      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            role: true,
            isActive: true,
          },
        },
      },
    });

    if (!patient) {
      throw new NotFoundException(
        `Patient with ID ${id} not found.`,
      );
    }

    return patient;
  }

  /**
   * Update patient
   */
  async update(id: number, dto: UpdatePatientDto) {
    const patient = await this.prisma.patient.findUnique({
      where: {
        id,
      },
    });

    if (!patient) {
      throw new NotFoundException(
        `Patient with ID ${id} not found.`,
      );
    }

    if (dto.email) {
      const existingUser = await this.prisma.user.findFirst({
        where: {
          email: dto.email,
          NOT: {
            id: patient.userId ?? undefined,
          },
        },
      });

      if (existingUser) {
        throw new ConflictException(
          'A user with this email already exists.',
        );
      }
    }

    const updatedPatient = await this.prisma.$transaction(
      async (tx) => {
        if (patient.userId) {
          await tx.user.update({
            where: {
              id: patient.userId,
            },

            data: {
              firstName: dto.firstName,
              lastName: dto.lastName,
              email: dto.email,
              phone: dto.phone,
            },
          });
        }

        return tx.patient.update({
          where: {
            id,
          },

          data: {
            dateOfBirth: dto.dateOfBirth
              ? new Date(dto.dateOfBirth)
              : undefined,

            gender: dto.gender,
            address: dto.address,
            city: dto.city,
            emergencyContact: dto.emergencyContact,
            emergencyPhone: dto.emergencyPhone,
            bloodType: dto.bloodType,
            allergies: dto.allergies,
            occupation: dto.occupation,
            notes: dto.notes,
          },

          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
              },
            },
          },
        });
      },
    );

    return updatedPatient;
  }

  /**
   * Deactivate patient
   */
  async deactivate(id: number) {
    const patient = await this.findOne(id);

    const updatedPatient = await this.prisma.$transaction(
      async (tx) => {
        const updated = await tx.patient.update({
          where: {
            id,
          },
          data: {
            isActive: false,
          },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
              },
            },
          },
        });

        if (patient.userId) {
          await tx.user.update({
            where: {
              id: patient.userId,
            },
            data: {
              isActive: false,
            },
          });
        }

        return updated;
      },
    );

    return {
      message: 'Patient deactivated successfully.',
      patient: updatedPatient,
      patientId: updatedPatient.id,
      patientNumber: updatedPatient.patientNumber,
      isActive: false,
    };
  }

  /**
   * Activate patient
   */
  async activate(id: number) {
    const patient = await this.findOne(id);

    const updatedPatient = await this.prisma.$transaction(
      async (tx) => {
        const updated = await tx.patient.update({
          where: {
            id,
          },
          data: {
            isActive: true,
          },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
              },
            },
          },
        });

        if (patient.userId) {
          await tx.user.update({
            where: {
              id: patient.userId,
            },
            data: {
              isActive: true,
            },
          });
        }

        return updated;
      },
    );

    return {
      message: 'Patient activated successfully.',
      patient: updatedPatient,
      patientId: updatedPatient.id,
      patientNumber: updatedPatient.patientNumber,
      isActive: true,
    };
  }
}