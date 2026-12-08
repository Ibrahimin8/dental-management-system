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

import { DentistsService } from './dentists.service';

import { CreateDentistDto } from './dto/create-dentist.dto';
import { UpdateDentistDto } from './dto/update-dentist.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Dentists')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dentists')
export class DentistsController {
  constructor(
    private readonly dentistsService: DentistsService,
  ) {}

  // ============================================================
  // CREATE DENTIST
  // ADMIN ONLY
  // ============================================================

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary:
      'Create dentist from existing DENTIST user or create a new DENTIST user',
    description:
      'Provide userId to create a Dentist profile for an existing DENTIST user. If userId is omitted, the system creates a new User with the DENTIST role and creates the Dentist profile in the same transaction.',
  })
  @ApiResponse({
    status: 201,
    description:
      'Dentist successfully created.',
  })
  @ApiResponse({
    status: 400,
    description:
      'Invalid request or supplied user does not have the DENTIST role.',
  })
  @ApiResponse({
    status: 401,
    description:
      'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin access required.',
  })
  @ApiResponse({
    status: 404,
    description:
      'Specified user was not found.',
  })
  @ApiResponse({
    status: 409,
    description:
      'Email, license number, or Dentist profile already exists.',
  })
  create(
    @Body()
    createDentistDto: CreateDentistDto,

    @Req()
    req: any,
  ) {
    return this.dentistsService.create(
      createDentistDto,
      req.user,
    );
  }

  // ============================================================
  // GET ALL DENTISTS
  // ADMIN / DENTIST / NURSE / RECEPTIONIST
  // ============================================================

  @Get()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Get all dentists',
  })
  @ApiResponse({
    status: 200,
    description:
      'List of dentists.',
  })
  @ApiResponse({
    status: 401,
    description:
      'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions.',
  })
  findAll() {
    return this.dentistsService.findAll();
  }

  // ============================================================
  // GET DENTIST BY ID
  // ADMIN / DENTIST / NURSE / RECEPTIONIST
  // ============================================================

  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Get dentist by ID',
  })
  @ApiResponse({
    status: 200,
    description:
      'Dentist successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description:
      'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions.',
  })
  @ApiResponse({
    status: 404,
    description:
      'Dentist not found.',
  })
  findOne(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,
  ) {
    return this.dentistsService.findOne(
      id,
    );
  }

  // ============================================================
  // UPDATE DENTIST
  // ADMIN ONLY
  // ============================================================

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary:
      'Update dentist and linked user information',
  })
  @ApiResponse({
    status: 200,
    description:
      'Dentist successfully updated.',
  })
  @ApiResponse({
    status: 401,
    description:
      'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin access required.',
  })
  @ApiResponse({
    status: 404,
    description:
      'Dentist not found.',
  })
  @ApiResponse({
    status: 409,
    description:
      'License number already exists.',
  })
  update(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,

    @Body()
    updateDentistDto: UpdateDentistDto,

    @Req()
    req: any,
  ) {
    return this.dentistsService.update(
      id,
      updateDentistDto,
      req.user,
    );
  }

  // ============================================================
  // DEACTIVATE DENTIST
  // ADMIN ONLY
  // ============================================================

  @Patch(':id/deactivate')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Deactivate dentist',
  })
  @ApiResponse({
    status: 200,
    description:
      'Dentist successfully deactivated.',
  })
  @ApiResponse({
    status: 401,
    description:
      'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin access required.',
  })
  @ApiResponse({
    status: 404,
    description:
      'Dentist not found.',
  })
  deactivate(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,

    @Req()
    req: any,
  ) {
    return this.dentistsService.deactivate(
      id,
      req.user,
    );
  }
}