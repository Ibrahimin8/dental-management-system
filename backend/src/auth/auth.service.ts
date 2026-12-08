import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';

import { PrismaService } from '../prisma/prisma.service';

import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // ==========================================
  // VALIDATE USER
  // ==========================================

  async validateUser(
    email: string,
    password: string,
  ) {
    const user =
      await this.prisma.user.findUnique({
        where: {
          email,
        },
      });

    // ========================================
    // USER NOT FOUND
    // ========================================

    if (!user) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    // ========================================
    // CHECK ACCOUNT STATUS
    // ========================================

    if (!user.isActive) {
      throw new UnauthorizedException(
        'Your account is inactive.',
      );
    }

    // ========================================
    // VERIFY PASSWORD
    // ========================================

    const passwordValid =
      await bcrypt.compare(
        password,
        user.passwordHash,
      );

    if (!passwordValid) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    return user;
  }

  // ==========================================
  // LOGIN
  // ==========================================

  async login(
    email: string,
    password: string,
  ) {
    const user =
      await this.validateUser(
        email,
        password,
      );

    // ========================================
    // UPDATE LAST LOGIN
    // ========================================

    const updatedUser =
      await this.prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          lastLoginAt: new Date(),
        },
      });

    // ========================================
    // JWT PAYLOAD
    // ========================================

    const payload = {
      sub: updatedUser.id,
      email: updatedUser.email,
      role: updatedUser.role,
    };

    // ========================================
    // RESPONSE
    // ========================================

    return {
      accessToken:
        this.jwtService.sign(payload),

      user: {
        id: updatedUser.id,

        firstName:
          updatedUser.firstName,

        lastName:
          updatedUser.lastName,

        email:
          updatedUser.email,

        phone:
          updatedUser.phone,

        role:
          updatedUser.role,

        isActive:
          updatedUser.isActive,

        mustChangePassword:
          updatedUser.mustChangePassword,

        lastLoginAt:
          updatedUser.lastLoginAt,
      },
    };
  }
}