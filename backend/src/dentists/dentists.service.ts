import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  AuditAction,
  Role,
} from '@prisma/client';

import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

import { CreateDentistDto } from './dto/create-dentist.dto';
import { UpdateDentistDto } from './dto/update-dentist.dto';

interface CurrentUser {
  userId: number;
  email: string;
  role: Role;
}

@Injectable()
export class DentistsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // ============================================================
  // CREATE DENTIST
  // ============================================================
  //
  // Two supported workflows:
  //
  // OPTION 1:
  // Existing DENTIST User
  //
  // {
  //   userId: 10,
  //   specialization: 'Orthodontics',
  //   licenseNumber: 'DEN-010'
  // }
  //
  // OPTION 2:
  // New User + Dentist
  //
  // {
  //   firstName: 'Michael',
  //   lastName: 'Brown',
  //   email: 'michael@dental.com',
  //   phone: '+251911111111',
  //   specialization: 'Orthodontics',
  //   licenseNumber: 'DEN-011'
  // }
  //
  // ============================================================

  async create(
    createDentistDto: CreateDentistDto,
    currentUser: CurrentUser,
  ) {
    const {
      userId,
      firstName,
      lastName,
      email,
      phone,
      password,
      specialization,
      licenseNumber,
    } = createDentistDto;

    // ==========================================================
    // DETERMINE CREATION MODE
    // ==========================================================

    const usingExistingUser =
      userId !== undefined &&
      userId !== null;

    // ==========================================================
    // EXISTING USER MODE VALIDATION
    // ==========================================================

    if (usingExistingUser) {
      if (
        firstName !== undefined ||
        lastName !== undefined ||
        email !== undefined ||
        phone !== undefined ||
        password !== undefined
      ) {
        throw new BadRequestException(
          'When userId is provided, do not provide firstName, lastName, phone, email, or password.',
        );
      }
    }

    // ==========================================================
    // NEW USER MODE VALIDATION
    // ==========================================================

    if (!usingExistingUser) {
      if (!firstName?.trim()) {
        throw new BadRequestException(
          'First name is required when creating a new dentist user.',
        );
      }

      if (!lastName?.trim()) {
        throw new BadRequestException(
          'Last name is required when creating a new dentist user.',
        );
      }

      if (!email?.trim()) {
        throw new BadRequestException(
          'Email is required when creating a new dentist user.',
        );
      }
    }

    // ==========================================================
    // NORMALIZE VALUES
    // ==========================================================

    const normalizedFirstName =
      firstName?.trim();

    const normalizedLastName =
      lastName?.trim();

    const normalizedEmail =
      email?.trim().toLowerCase();

    const normalizedPhone =
      phone?.trim() || null;

    const normalizedSpecialization =
      specialization?.trim() || null;

    const normalizedLicenseNumber =
      licenseNumber?.trim() || null;

    // ==========================================================
    // CHECK LICENSE NUMBER
    // ==========================================================

    if (normalizedLicenseNumber) {
      const existingLicense =
        await this.prisma.dentist.findUnique({
          where: {
            licenseNumber:
              normalizedLicenseNumber,
          },
        });

      if (existingLicense) {
        throw new ConflictException(
          'This license number already exists.',
        );
      }
    }

    // ==========================================================
    // TEMPORARY PASSWORD
    // ==========================================================
    //
    // Only needed when creating a NEW user and the administrator
    // did not supply a password.
    //
    // ==========================================================

    let temporaryPassword:
      | string
      | null = null;

    if (
      !usingExistingUser &&
      !password
    ) {
      temporaryPassword =
        this.generateTemporaryPassword();
    }

    const initialPassword =
      password ||
      temporaryPassword;

    // ==========================================================
    // TRANSACTION
    // ==========================================================
    //
    // User and Dentist are created atomically.
    //
    // If Dentist creation fails, User creation is rolled back.
    //
    // ==========================================================

    const dentist =
      await this.prisma.$transaction(
        async (tx) => {
          let dentistUserId: number;

          // ======================================================
          // OPTION 1
          // EXISTING DENTIST USER
          // ======================================================

          if (usingExistingUser) {
            const existingUser =
              await tx.user.findUnique({
                where: {
                  id: userId,
                },

                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                  phone: true,
                  role: true,
                  isActive: true,
                },
              });

            if (!existingUser) {
              throw new NotFoundException(
                `User with ID ${userId} was not found.`,
              );
            }

            // ----------------------------------------------------
            // Verify DENTIST role
            // ----------------------------------------------------

            if (
              existingUser.role !==
              Role.DENTIST
            ) {
              throw new BadRequestException(
                `User with ID ${userId} does not have the DENTIST role.`,
              );
            }

            // ----------------------------------------------------
            // Check whether Dentist profile already exists
            // ----------------------------------------------------

            const existingDentist =
              await tx.dentist.findUnique({
                where: {
                  userId:
                    existingUser.id,
                },

                select: {
                  id: true,
                },
              });

            if (existingDentist) {
              throw new ConflictException(
                `User with ID ${userId} already has a dentist profile.`,
              );
            }

            dentistUserId =
              existingUser.id;
          }

          // ======================================================
          // OPTION 2
          // CREATE NEW USER
          // ======================================================

          else {
            // ----------------------------------------------------
            // Check email inside transaction
            // ----------------------------------------------------

            const existingUser =
              await tx.user.findUnique({
                where: {
                  email:
                    normalizedEmail!,
                },

                select: {
                  id: true,
                },
              });

            if (existingUser) {
              throw new ConflictException(
                'A user with this email already exists.',
              );
            }

            // ----------------------------------------------------
            // Hash password
            // ----------------------------------------------------

            const passwordHash =
              await bcrypt.hash(
                initialPassword!,
                12,
              );

            // ----------------------------------------------------
            // Create User
            // ----------------------------------------------------

            const newUser =
              await tx.user.create({
                data: {
                  firstName:
                    normalizedFirstName!,

                  lastName:
                    normalizedLastName!,

                  email:
                    normalizedEmail!,

                  phone:
                    normalizedPhone,

                  passwordHash,

                  role:
                    Role.DENTIST,

                  isActive: true,
                },
              });

            dentistUserId =
              newUser.id;
          }

          // ======================================================
          // CREATE DENTIST PROFILE
          // ======================================================

          return tx.dentist.create({
            data: {
              userId:
                dentistUserId,

              specialization:
                normalizedSpecialization,

              licenseNumber:
                normalizedLicenseNumber,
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

    // ============================================================
    // AUDIT LOG
    // ============================================================

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.CREATE,
      'DENTIST',
      dentist.id,
      `Created dentist ${dentist.user.firstName} ${dentist.user.lastName}`,
    );

    // ============================================================
    // RESPONSE
    // ============================================================
    //
    // Only return temporaryPassword when a NEW user was created
    // and the password was automatically generated.
    //
    // ============================================================

    return {
      ...dentist,

      ...(temporaryPassword
        ? {
            temporaryPassword,
          }
        : {}),
    };
  }

  // ============================================================
  // GENERATE SECURE TEMPORARY PASSWORD
  // ============================================================

  private generateTemporaryPassword(): string {
    return randomBytes(18)
      .toString('base64url')
      .slice(0, 18);
  }

  // ============================================================
  // GET ALL DENTISTS
  // ============================================================

  async findAll() {
    return this.prisma.dentist.findMany({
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

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // ============================================================
  // GET DENTIST BY ID
  // ============================================================

  async findOne(id: number) {
    const dentist =
      await this.prisma.dentist.findUnique({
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

          appointments: true,
          dentalRecords: true,
          treatments: true,
          prescriptions: true,
        },
      });

    if (!dentist) {
      throw new NotFoundException(
        `Dentist with ID ${id} not found`,
      );
    }

    return dentist;
  }

  // ============================================================
  // UPDATE DENTIST
  // ============================================================

  async update(
    id: number,
    updateDentistDto: UpdateDentistDto,
    currentUser: CurrentUser,
  ) {
    const dentist =
      await this.prisma.dentist.findUnique({
        where: {
          id,
        },

        include: {
          user: true,
        },
      });

    if (!dentist) {
      throw new NotFoundException(
        `Dentist with ID ${id} not found`,
      );
    }

    const {
      firstName,
      lastName,
      phone,
      specialization,
      licenseNumber,
    } = updateDentistDto;

    // ==========================================================
    // CHECK LICENSE NUMBER
    // ==========================================================

    if (
      licenseNumber !== undefined &&
      licenseNumber.trim() !== ''
    ) {
      const normalizedLicenseNumber =
        licenseNumber.trim();

      const existingLicense =
        await this.prisma.dentist.findFirst({
          where: {
            licenseNumber:
              normalizedLicenseNumber,

            NOT: {
              id,
            },
          },
        });

      if (existingLicense) {
        throw new ConflictException(
          'This license number already exists',
        );
      }
    }

    // ==========================================================
    // UPDATE USER + DENTIST
    // ==========================================================

    const updatedDentist =
      await this.prisma.$transaction(
        async (tx) => {
          await tx.user.update({
            where: {
              id: dentist.userId,
            },

            data: {
              ...(firstName !== undefined
                ? {
                    firstName:
                      firstName.trim(),
                  }
                : {}),

              ...(lastName !== undefined
                ? {
                    lastName:
                      lastName.trim(),
                  }
                : {}),

              ...(phone !== undefined
                ? {
                    phone:
                      phone.trim() ||
                      null,
                  }
                : {}),
            },
          });

          return tx.dentist.update({
            where: {
              id,
            },

            data: {
              ...(specialization !==
              undefined
                ? {
                    specialization:
                      specialization.trim() ||
                      null,
                  }
                : {}),

              ...(licenseNumber !==
              undefined
                ? {
                    licenseNumber:
                      licenseNumber.trim() ||
                      null,
                  }
                : {}),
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

    // ==========================================================
    // AUDIT LOG
    // ==========================================================

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.UPDATE,
      'DENTIST',
      id,
      `Updated dentist ${updatedDentist.user.firstName} ${updatedDentist.user.lastName}`,
    );

    return updatedDentist;
  }

  // ============================================================
  // DEACTIVATE DENTIST
  // ============================================================

  async deactivate(
    id: number,
    currentUser: CurrentUser,
  ) {
    const dentist =
      await this.prisma.dentist.findUnique({
        where: {
          id,
        },

        include: {
          user: true,
        },
      });

    if (!dentist) {
      throw new NotFoundException(
        `Dentist with ID ${id} not found`,
      );
    }

    await this.prisma.$transaction(
      async (tx) => {
        await tx.user.update({
          where: {
            id: dentist.userId,
          },

          data: {
            isActive: false,
          },
        });
      },
    );

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.UPDATE,
      'DENTIST',
      id,
      `Deactivated dentist ${dentist.user.firstName} ${dentist.user.lastName}`,
    );

    return {
      message:
        'Dentist deactivated successfully',

      dentistId: id,

      isActive: false,
    };
  }
}