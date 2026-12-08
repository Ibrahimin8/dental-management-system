import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';

@ApiTags('Authorization Test')
@ApiBearerAuth('access-token')
@Controller('auth-test')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuthTestController {

  @Get('admin')
  @Roles(Role.ADMIN)
  adminOnly() {
    return {
      success: true,
      message: 'Welcome ADMIN. You have access to this endpoint.',
    };
  }

  @Get('clinical')
  @Roles(Role.ADMIN, Role.DENTIST, Role.NURSE)
  clinicalAccess() {
    return {
      success: true,
      message: 'You have clinical access.',
    };
  }

  @Get('reception')
  @Roles(Role.ADMIN, Role.RECEPTIONIST)
  receptionAccess() {
    return {
      success: true,
      message: 'You have reception access.',
    };
  }
}