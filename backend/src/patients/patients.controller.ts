import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { Role } from '@prisma/client';

import { PatientsService } from './patients.service';

import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Patients')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('patients')
export class PatientsController {
  constructor(
    private readonly patientsService: PatientsService,
  ) {}

  // =====================================================
  // CREATE PATIENT
  // ADMIN / RECEPTIONIST
  //
  // Patient number is generated automatically
  // by PatientsService.
  // =====================================================

  @Post()
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Create a new patient',
    description:
      'Creates a new patient. The patient number is generated automatically by the system.',
  })
  @ApiResponse({
    status: 201,
    description:
      'Patient successfully created with an automatically generated patient number.',
  })
  @ApiResponse({
    status: 400,
    description:
      'Invalid patient information.',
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
    status: 409,
    description:
      'A user with the supplied email already exists.',
  })
  create(
    @Body()
    createPatientDto: CreatePatientDto,
  ) {
    return this.patientsService.create(
      createPatientDto,
    );
  }

  // =====================================================
  // GET ALL PATIENTS
  // ADMIN / DENTIST / NURSE / RECEPTIONIST
  // =====================================================

  @Get()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Get all patients',
  })
  @ApiResponse({
    status: 200,
    description:
      'List of patients.',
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
    return this.patientsService.findAll();
  }

  // =====================================================
  // GET PATIENT BY ID
  // ADMIN / DENTIST / NURSE / RECEPTIONIST
  // =====================================================

  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Get patient by ID',
  })
  @ApiResponse({
    status: 200,
    description:
      'Patient successfully retrieved.',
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
      'Patient not found.',
  })
  findOne(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,
  ) {
    return this.patientsService.findOne(id);
  }

  // =====================================================
  // UPDATE PATIENT
  // ADMIN / RECEPTIONIST
  //
  // Patient number cannot be changed.
  // =====================================================

  @Patch(':id')
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Update patient information',
    description:
      'Updates patient information. The automatically generated patient number cannot be changed.',
  })
  @ApiResponse({
    status: 200,
    description:
      'Patient successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description:
      'Invalid patient information.',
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
      'Patient not found.',
  })
  @ApiResponse({
    status: 409,
    description:
      'A user with the supplied email already exists.',
  })
  update(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,

    @Body()
    updatePatientDto: UpdatePatientDto,
  ) {
    return this.patientsService.update(
      id,
      updatePatientDto,
    );
  }

  // =====================================================
  // DEACTIVATE PATIENT
  // ADMIN ONLY
  // =====================================================

  @Patch(':id/deactivate')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Deactivate a patient',
    description:
      'Deactivates a patient and its linked user account.',
  })
  @ApiResponse({
    status: 200,
    description:
      'Patient successfully deactivated.',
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
      'Patient not found.',
  })
  deactivate(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,
  ) {
    return this.patientsService.deactivate(id);
  }

  // =====================================================
  // ACTIVATE PATIENT
  // ADMIN ONLY
  // =====================================================

  @Patch(':id/activate')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Activate a patient',
    description:
      'Activates a patient and its linked user account.',
  })
  @ApiResponse({
    status: 200,
    description:
      'Patient successfully activated.',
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
      'Patient not found.',
  })
  activate(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,
  ) {
    return this.patientsService.activate(id);
  }
}