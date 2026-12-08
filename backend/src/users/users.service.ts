import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import {
  AuditAction,
  Prisma,
  Role,
} from '@prisma/client';

import { randomInt } from 'crypto';

import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma/prisma.service';

import { AuditLogsService } from '../audit-logs/audit-logs.service';

import { CreateUserDto } from './dto/create-user.dto';

import { UpdateUserDto } from './dto/update-user.dto';

import { ChangePasswordDto } from './dto/change-password.dto';

import { ResetUserPasswordDto } from './dto/reset-user-password.dto';

interface CurrentUser {
  userId: number;
  email: string;
  role: Role;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // ============================================================
  // GENERATE TEMPORARY PASSWORD
  // ============================================================

  private generateTemporaryPassword(): string {
    /*
     * Avoid ambiguous characters:
     *
     * 0 / O
     * 1 / I / l
     */

    const characters =
      'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';

    const length = 12;

    let password = '';

    for (let i = 0; i < length; i++) {
      const index = randomInt(
        0,
        characters.length,
      );

      password += characters[index];
    }

    return password;
  }

  // ============================================================
  // CREATE USER
  // ============================================================

  async create(
    dto: CreateUserDto,
    currentUser: CurrentUser,
  ) {
    // ==========================================================
    // NORMALIZE INPUT
    // ==========================================================

    const firstName =
      dto.firstName.trim();

    const lastName =
      dto.lastName.trim();

    const email =
      dto.email
        .trim()
        .toLowerCase();

    const phone =
      dto.phone?.trim() || undefined;

    /*
     * Never trim passwords.
     *
     * A supplied password must be preserved exactly.
     */

    const suppliedPassword =
      dto.password;

    // ==========================================================
    // VALIDATE BASIC FIELDS
    // ==========================================================

    if (!firstName) {
      throw new BadRequestException(
        'First name is required.',
      );
    }

    if (!lastName) {
      throw new BadRequestException(
        'Last name is required.',
      );
    }

    if (!email) {
      throw new BadRequestException(
        'Email is required.',
      );
    }

    // ==========================================================
    // CHECK DUPLICATE EMAIL
    // ==========================================================

    const existingUser =
      await this.prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (existingUser) {
      throw new ConflictException(
        'Email already exists.',
      );
    }

    // ==========================================================
    // DETERMINE PASSWORD
    // ==========================================================

    let password =
      suppliedPassword;

    let temporaryPassword:
      | string
      | undefined;

    /*
     * ========================================================
     * DENTIST WITHOUT PASSWORD
     * ========================================================
     *
     * If an ADMIN creates a dentist without entering a
     * password, generate exactly ONE temporary password.
     *
     * IMPORTANT:
     *
     * The exact same temporaryPassword is:
     *
     * 1. Hashed
     * 2. Stored indirectly through passwordHash
     * 3. Returned to the administrator
     *
     * We NEVER generate a second password.
     * ========================================================
     */

    if (
      dto.role === Role.DENTIST &&
      !password
    ) {
      temporaryPassword =
        this.generateTemporaryPassword();

      password =
        temporaryPassword;
    }

    // ==========================================================
    // PASSWORD REQUIRED
    // ==========================================================

    if (!password) {
      throw new BadRequestException(
        'Password is required for this user role.',
      );
    }

    // ==========================================================
    // PASSWORD LENGTH
    // ==========================================================

    if (password.length < 8) {
      throw new BadRequestException(
        'Password must contain at least 8 characters.',
      );
    }

    // ==========================================================
    // HASH PASSWORD
    // ==========================================================

    const passwordHash =
      await bcrypt.hash(
        password,
        12,
      );

    // ==========================================================
    // DEVELOPMENT PASSWORD VERIFICATION
    // ==========================================================
    //
    // This verifies immediately that the password we just
    // hashed can actually be compared successfully.
    //
    // IMPORTANT:
    // We do NOT log the plaintext password.
    //
    // Remove this diagnostic after testing.
    // ==========================================================

    const passwordHashCheck =
      await bcrypt.compare(
        password,
        passwordHash,
      );

    console.log(
      '[CREATE USER] bcrypt self-check:',
      passwordHashCheck,
    );

    if (!passwordHashCheck) {
      throw new BadRequestException(
        'Password hashing verification failed.',
      );
    }

    // ==========================================================
    // MUST CHANGE PASSWORD
    // ==========================================================

    const mustChangePassword =
      Boolean(temporaryPassword);

    // ==========================================================
    // CREATE USER + DENTIST PROFILE
    // ==========================================================

    const user =
      await this.prisma.$transaction(
        async (tx) => {
          // ----------------------------------------------------
          // CREATE USER
          // ----------------------------------------------------

          const createdUser =
            await tx.user.create({
              data: {
                firstName,

                lastName,

                email,

                passwordHash,

                phone,

                role:
                  dto.role,

                isActive:
                  true,

                mustChangePassword,
              },

              select: {
                id: true,

                firstName: true,

                lastName: true,

                email: true,

                phone: true,

                role: true,

                isActive: true,

                mustChangePassword: true,

                lastLoginAt: true,

                createdAt: true,

                updatedAt: true,
              },
            });

          // ----------------------------------------------------
          // CREATE DENTIST PROFILE
          // ----------------------------------------------------

          if (
            dto.role ===
            Role.DENTIST
          ) {
            await tx.dentist.create({
              data: {
                userId:
                  createdUser.id,

                specialization:
                  null,

                licenseNumber:
                  null,
              },
            });
          }

          return createdUser;
        },
      );

    // ==========================================================
    // USER AUDIT LOG
    // ==========================================================

    await this.auditLogsService.log(
      currentUser.userId,

      AuditAction.CREATE,

      'USER',

      user.id,

      `Created user "${user.email}" with role ${user.role}`,
    );

    // ==========================================================
    // DENTIST AUDIT LOG
    // ==========================================================

    if (
      user.role ===
      Role.DENTIST
    ) {
      const dentist =
        await this.prisma.dentist.findUnique({
          where: {
            userId:
              user.id,
          },
        });

      if (dentist) {
        await this.auditLogsService.log(
          currentUser.userId,

          AuditAction.CREATE,

          'DENTIST',

          dentist.id,

          `Created dentist profile for ${user.firstName} ${user.lastName}`,
        );
      }
    }

    // ==========================================================
    // RESPONSE
    // ==========================================================

    return {
      message:
        temporaryPassword
          ? 'Dentist created successfully. A temporary password was generated.'
          : 'User created successfully.',

      /*
       * Development/testing only.
       *
       * In production this should be delivered through
       * secure email/SMS instead of returned in the API.
       */

      ...(temporaryPassword
        ? {
            temporaryPassword,
          }
        : {}),

      user,
    };
  }

  // ============================================================
  // GET ALL USERS
  // ============================================================

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,

        firstName: true,

        lastName: true,

        email: true,

        phone: true,

        role: true,

        isActive: true,

        mustChangePassword: true,

        lastLoginAt: true,

        createdAt: true,

        updatedAt: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // ============================================================
  // GET USER BY ID
  // ============================================================

  async findOne(
    id: number,
  ) {
    const user =
      await this.prisma.user.findUnique({
        where: {
          id,
        },

        select: {
          id: true,

          firstName: true,

          lastName: true,

          email: true,

          phone: true,

          role: true,

          isActive: true,

          mustChangePassword: true,

          lastLoginAt: true,

          createdAt: true,

          updatedAt: true,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found.',
      );
    }

    return user;
  }

  // ============================================================
  // UPDATE USER
  // ============================================================

  async update(
    id: number,
    dto: UpdateUserDto,
    currentUser: CurrentUser,
  ) {
    // ==========================================================
    // GET EXISTING USER
    // ==========================================================

    const existingUser =
      await this.prisma.user.findUnique({
        where: {
          id,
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
        'User not found.',
      );
    }

    // ==========================================================
    // CHECK EMAIL DUPLICATE
    // ==========================================================

    if (dto.email) {
      const normalizedEmail =
        dto.email
          .trim()
          .toLowerCase();

      const existingEmail =
        await this.prisma.user.findFirst({
          where: {
            email:
              normalizedEmail,

            NOT: {
              id,
            },
          },
        });

      if (existingEmail) {
        throw new ConflictException(
          'Email already exists.',
        );
      }

      dto.email =
        normalizedEmail;
    }

    // ==========================================================
    // DETERMINE NEW ROLE
    // ==========================================================

    const newRole =
      dto.role ??
      existingUser.role;

    // ==========================================================
    // PROTECT CURRENT ADMIN
    // ==========================================================

    if (
      id === currentUser.userId &&
      existingUser.role ===
        Role.ADMIN &&
      newRole !== Role.ADMIN
    ) {
      throw new ConflictException(
        'You cannot remove the ADMIN role from your own account.',
      );
    }

    // ==========================================================
    // DETECT ROLE CHANGE TO DENTIST
    // ==========================================================

    const becomingDentist =
      existingUser.role !==
        Role.DENTIST &&
      newRole ===
        Role.DENTIST;

    // ==========================================================
    // PASSWORD
    // ==========================================================

    let passwordHash:
      | string
      | undefined;

    if (
      dto.password
    ) {
      if (
        dto.password.length <
        8
      ) {
        throw new BadRequestException(
          'Password must contain at least 8 characters.',
        );
      }

      passwordHash =
        await bcrypt.hash(
          dto.password,
          12,
        );

      const passwordCheck =
        await bcrypt.compare(
          dto.password,
          passwordHash,
        );

      if (!passwordCheck) {
        throw new BadRequestException(
          'Password hashing verification failed.',
        );
      }
    }

    // ==========================================================
    // BUILD UPDATE DATA
    // ==========================================================

    const data:
      Prisma.UserUpdateInput =
      {
        firstName:
          dto.firstName,

        lastName:
          dto.lastName,

        email:
          dto.email,

        phone:
          dto.phone,

        role:
          dto.role,
      };

    if (passwordHash) {
      data.passwordHash =
        passwordHash;

      /*
       * Explicitly supplied password is treated as a
       * permanent password.
       */

      data.mustChangePassword =
        false;
    }

    // ==========================================================
    // UPDATE USER + DENTIST PROFILE
    // ==========================================================

    const user =
      await this.prisma.$transaction(
        async (tx) => {
          const updatedUser =
            await tx.user.update({
              where: {
                id,
              },

              data,

              select: {
                id: true,

                firstName: true,

                lastName: true,

                email: true,

                phone: true,

                role: true,

                isActive: true,

                mustChangePassword:
                  true,

                lastLoginAt: true,

                createdAt: true,

                updatedAt: true,
              },
            });

          // ----------------------------------------------------
          // CREATE DENTIST PROFILE IF NEEDED
          // ----------------------------------------------------

          if (
            becomingDentist
          ) {
            const existingDentist =
              await tx.dentist.findUnique({
                where: {
                  userId:
                    id,
                },
              });

            if (
              !existingDentist
            ) {
              await tx.dentist.create({
                data: {
                  userId:
                    id,

                  specialization:
                    null,

                  licenseNumber:
                    null,
                },
              });
            }
          }

          return updatedUser;
        },
      );

    // ==========================================================
    // USER AUDIT LOG
    // ==========================================================

    await this.auditLogsService.log(
      currentUser.userId,

      AuditAction.UPDATE,

      'USER',

      user.id,

      `Updated profile for user "${user.email}"`,
    );

    // ==========================================================
    // DENTIST AUDIT LOG
    // ==========================================================

    if (
      becomingDentist
    ) {
      const dentist =
        await this.prisma.dentist.findUnique({
          where: {
            userId:
              user.id,
          },
        });

      if (dentist) {
        await this.auditLogsService.log(
          currentUser.userId,

          AuditAction.CREATE,

          'DENTIST',

          dentist.id,

          `Created dentist profile for ${user.firstName} ${user.lastName}`,
        );
      }
    }

    // ==========================================================
    // RESPONSE
    // ==========================================================

    return {
      message:
        'User updated successfully.',

      user,
    };
  }

  // ============================================================
  // RESET USER PASSWORD
  // ============================================================

  async resetPassword(
    id: number,
    dto: ResetUserPasswordDto,
    currentUser: CurrentUser,
  ) {
    // ==========================================================
    // FIND USER
    // ==========================================================

    const user =
      await this.prisma.user.findUnique({
        where: {
          id,
        },

        select: {
          id: true,

          firstName: true,

          lastName: true,

          email: true,

          role: true,

          isActive: true,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found.',
      );
    }

    // ==========================================================
    // CHECK ACCOUNT STATUS
    // ==========================================================

    if (!user.isActive) {
      throw new BadRequestException(
        'Cannot reset password for an inactive user.',
      );
    }

    // ==========================================================
    // PREVENT SELF RESET
    // ==========================================================

    if (
      user.id ===
      currentUser.userId
    ) {
      throw new BadRequestException(
        'Use the change-password endpoint to change your own password.',
      );
    }

    // ==========================================================
    // DETERMINE TEMPORARY PASSWORD
    // ==========================================================

    const temporaryPassword =
      dto.temporaryPassword?.trim() ||
      this.generateTemporaryPassword();

    // ==========================================================
    // VALIDATE PASSWORD
    // ==========================================================

    if (
      temporaryPassword.length <
      8
    ) {
      throw new BadRequestException(
        'Temporary password must contain at least 8 characters.',
      );
    }

    // ==========================================================
    // HASH PASSWORD
    // ==========================================================

    const passwordHash =
      await bcrypt.hash(
        temporaryPassword,
        12,
      );

    // ==========================================================
    // VERIFY HASH
    // ==========================================================

    const passwordHashCheck =
      await bcrypt.compare(
        temporaryPassword,
        passwordHash,
      );

    if (!passwordHashCheck) {
      throw new BadRequestException(
        'Password hashing verification failed.',
      );
    }

    // ==========================================================
    // UPDATE USER
    // ==========================================================

    const updatedUser =
      await this.prisma.user.update({
        where: {
          id: user.id,
        },

        data: {
          passwordHash,

          mustChangePassword:
            true,
        },

        select: {
          id: true,

          firstName: true,

          lastName: true,

          email: true,

          phone: true,

          role: true,

          isActive: true,

          mustChangePassword:
            true,

          lastLoginAt: true,

          createdAt: true,

          updatedAt: true,
        },
      });

    // ==========================================================
    // AUDIT LOG
    // ==========================================================

    await this.auditLogsService.log(
      currentUser.userId,

      AuditAction.UPDATE,

      'USER',

      user.id,

      `Reset password for user "${user.email}"`,
    );

    // ==========================================================
    // RESPONSE
    // ==========================================================

    return {
      message:
        'Password reset successfully.',

      temporaryPassword,

      user: updatedUser,
    };
  }

  // ============================================================
  // DEACTIVATE USER
  // ============================================================

  async deactivate(
    id: number,
    currentUser: CurrentUser,
  ) {
    await this.findOne(id);

    const user =
      await this.prisma.user.update({
        where: {
          id,
        },

        data: {
          isActive: false,
        },

        select: {
          id: true,

          firstName: true,

          lastName: true,

          email: true,

          role: true,

          isActive: true,

          mustChangePassword:
            true,
        },
      });

    await this.auditLogsService.log(
      currentUser.userId,

      AuditAction.UPDATE,

      'USER',

      user.id,

      `Deactivated user account "${user.email}"`,
    );

    return {
      message:
        'User deactivated successfully',

      user,
    };
  }

  // ============================================================
  // ACTIVATE USER
  // ============================================================

  async activate(
    id: number,
    currentUser: CurrentUser,
  ) {
    await this.findOne(id);

    const user =
      await this.prisma.user.update({
        where: {
          id,
        },

        data: {
          isActive: true,
        },

        select: {
          id: true,

          firstName: true,

          lastName: true,

          email: true,

          role: true,

          isActive: true,

          mustChangePassword:
            true,
        },
      });

    await this.auditLogsService.log(
      currentUser.userId,

      AuditAction.UPDATE,

      'USER',

      user.id,

      `Activated user account "${user.email}"`,
    );

    return {
      message:
        'User activated successfully',

      user,
    };
  }

  // ============================================================
  // CHANGE OWN PASSWORD
  // ============================================================

  async changePassword(
    userId: number,
    dto: ChangePasswordDto,
  ) {
    // ==========================================================
    // VALIDATE CONFIRMATION
    // ==========================================================

    if (
      dto.newPassword !==
      dto.confirmPassword
    ) {
      throw new BadRequestException(
        'New password and confirmation password do not match.',
      );
    }

    // ==========================================================
    // PREVENT SAME PASSWORD
    // ==========================================================

    if (
      dto.currentPassword ===
      dto.newPassword
    ) {
      throw new BadRequestException(
        'New password must be different from your current password.',
      );
    }

    // ==========================================================
    // PASSWORD LENGTH
    // ==========================================================

    if (
      dto.newPassword.length <
      8
    ) {
      throw new BadRequestException(
        'New password must contain at least 8 characters.',
      );
    }

    // ==========================================================
    // FIND USER
    // ==========================================================

    const user =
      await this.prisma.user.findUnique({
        where: {
          id: userId,
        },

        select: {
          id: true,

          email: true,

          firstName: true,

          lastName: true,

          passwordHash: true,

          isActive: true,

          mustChangePassword:
            true,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'User account not found.',
      );
    }

    // ==========================================================
    // CHECK ACCOUNT STATUS
    // ==========================================================

    if (!user.isActive) {
      throw new UnauthorizedException(
        'Your account is inactive.',
      );
    }

    // ==========================================================
    // VERIFY CURRENT PASSWORD
    // ==========================================================

    const currentPasswordValid =
      await bcrypt.compare(
        dto.currentPassword,
        user.passwordHash,
      );

    if (
      !currentPasswordValid
    ) {
      throw new UnauthorizedException(
        'Current password is incorrect.',
      );
    }

    // ==========================================================
    // HASH NEW PASSWORD
    // ==========================================================

    const passwordHash =
      await bcrypt.hash(
        dto.newPassword,
        12,
      );

    // ==========================================================
    // UPDATE PASSWORD
    // ==========================================================

    const updatedUser =
      await this.prisma.user.update({
        where: {
          id: user.id,
        },

        data: {
          passwordHash,

          mustChangePassword:
            false,
        },

        select: {
          id: true,

          firstName: true,

          lastName: true,

          email: true,

          phone: true,

          role: true,

          isActive: true,

          mustChangePassword:
            true,

          lastLoginAt: true,

          createdAt: true,

          updatedAt: true,
        },
      });

    // ==========================================================
    // AUDIT LOG
    // ==========================================================

    await this.auditLogsService.log(
      user.id,

      AuditAction.UPDATE,

      'USER',

      user.id,

      `Password changed for user "${user.email}"`,
    );

    // ==========================================================
    // RESPONSE
    // ==========================================================

    return {
      message:
        'Password changed successfully.',

      user: updatedUser,
    };
  }
}