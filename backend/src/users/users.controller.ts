import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { Role } from '@prisma/client';

import { UsersService } from './users.service';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetUserPasswordDto } from './dto/reset-user-password.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Users')
@ApiBearerAuth('access-token')
@UseGuards(
  JwtAuthGuard,
  RolesGuard,
)
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  // ==========================================
  // CREATE USER
  // ADMIN ONLY
  // ==========================================

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Create a new user',
  })
  @ApiResponse({
    status: 201,
    description:
      'User successfully created',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin access required',
  })
  create(
    @Body() dto: CreateUserDto,
    @Req() req: any,
  ) {
    return this.usersService.create(
      dto,
      req.user,
    );
  }

  // ==========================================
  // GET ALL USERS
  // ADMIN ONLY
  // ==========================================

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get all users',
  })
  @ApiResponse({
    status: 200,
    description: 'List of users',
  })
  findAll() {
    return this.usersService.findAll();
  }

  // ==========================================
  // CHANGE MY PASSWORD
  // ALL AUTHENTICATED USERS
  // ==========================================

  @Patch('me/password')
  @ApiOperation({
    summary:
      'Change the authenticated user password',
    description:
      'Changes the password of the currently authenticated user. The user ID is taken from the JWT token.',
  })
  @ApiResponse({
    status: 200,
    description:
      'Password changed successfully',
  })
  @ApiResponse({
    status: 400,
    description:
      'Invalid password data or passwords do not match',
  })
  @ApiResponse({
    status: 401,
    description:
      'Current password is incorrect or account is inactive',
  })
  @ApiResponse({
    status: 404,
    description:
      'User account not found',
  })
  changePassword(
    @Body() dto: ChangePasswordDto,
    @Req() req: any,
  ) {
    return this.usersService.changePassword(
      req.user.userId,
      dto,
    );
  }

  // ==========================================
  // RESET USER PASSWORD
  // ADMIN ONLY
  // ==========================================

  @Patch(':id/reset-password')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary:
      'Reset a user password',
    description:
      'Allows an administrator to reset another user password. A secure temporary password is generated when one is not supplied. The user must change the temporary password after login.',
  })
  @ApiResponse({
    status: 200,
    description:
      'Password reset successfully',
  })
  @ApiResponse({
    status: 400,
    description:
      'Cannot reset this password',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin access required',
  })
  @ApiResponse({
    status: 404,
    description:
      'User not found',
  })
  resetPassword(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,

    @Body()
    dto: ResetUserPasswordDto,

    @Req() req: any,
  ) {
    return this.usersService.resetPassword(
      id,
      dto,
      req.user,
    );
  }

  // ==========================================
  // GET USER BY ID
  // ADMIN ONLY
  // ==========================================

  @Get(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get user by ID',
  })
  @ApiResponse({
    status: 200,
    description:
      'User successfully retrieved',
  })
  @ApiResponse({
    status: 404,
    description:
      'User not found',
  })
  findOne(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,
  ) {
    return this.usersService.findOne(id);
  }

  // ==========================================
  // UPDATE USER
  // ADMIN ONLY
  // ==========================================

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Update user',
  })
  @ApiResponse({
    status: 200,
    description:
      'User successfully updated',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin access required',
  })
  @ApiResponse({
    status: 404,
    description:
      'User not found',
  })
  update(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,

    @Body() dto: UpdateUserDto,

    @Req() req: any,
  ) {
    return this.usersService.update(
      id,
      dto,
      req.user,
    );
  }

  // ==========================================
  // DEACTIVATE USER
  // ADMIN ONLY
  // ==========================================

  @Patch(':id/deactivate')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary:
      'Deactivate user',
  })
  @ApiResponse({
    status: 200,
    description:
      'User successfully deactivated',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin access required',
  })
  @ApiResponse({
    status: 404,
    description:
      'User not found',
  })
  deactivate(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,

    @Req() req: any,
  ) {
    return this.usersService.deactivate(
      id,
      req.user,
    );
  }

  // ==========================================
  // ACTIVATE USER
  // ADMIN ONLY
  // ==========================================

  @Patch(':id/activate')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary:
      'Activate user',
  })
  @ApiResponse({
    status: 200,
    description:
      'User successfully activated',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin access required',
  })
  @ApiResponse({
    status: 404,
    description:
      'User not found',
  })
  activate(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,

    @Req() req: any,
  ) {
    return this.usersService.activate(
      id,
      req.user,
    );
  }
}