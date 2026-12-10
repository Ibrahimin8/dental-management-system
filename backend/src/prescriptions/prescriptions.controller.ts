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
import { PrescriptionsService } from './prescriptions.service';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Prescriptions')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(
    private readonly prescriptionsService: PrescriptionsService,
  ) {}

  // =====================================================
  // CREATE PRESCRIPTION
  // ADMIN, DENTIST
  // =====================================================

  @Post()
  @Roles(Role.ADMIN, Role.DENTIST)
  @ApiOperation({
    summary: 'Create a prescription',
  })
  @ApiResponse({
    status: 201,
    description: 'Prescription successfully created',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - admin or dentist access required',
  })
  create(
    @Body() dto: CreatePrescriptionDto,
    @Req() req: any,
  ) {
    return this.prescriptionsService.create(dto, req.user);
  }

  // =====================================================
  // GET ALL PRESCRIPTIONS
  // ADMIN, DENTIST, NURSE
  // =====================================================

  @Get()
  @Roles(Role.ADMIN, Role.DENTIST, Role.NURSE)
  @ApiOperation({
    summary: 'Get all prescriptions',
  })
  @ApiResponse({
    status: 200,
    description: 'List of prescriptions',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  findAll() {
    return this.prescriptionsService.findAll();
  }

  // =====================================================
  // GET PRESCRIPTIONS BY PATIENT
  // ADMIN, DENTIST, NURSE
  // =====================================================

  @Get('patient/:patientId')
  @Roles(Role.ADMIN, Role.DENTIST, Role.NURSE)
  @ApiOperation({
    summary: 'Get prescriptions for a patient',
  })
  @ApiResponse({
    status: 200,
    description: 'Patient prescriptions successfully retrieved',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  findByPatient(
    @Param('patientId', ParseIntPipe)
    patientId: number,
  ) {
    return this.prescriptionsService.findByPatient(patientId);
  }

  // =====================================================
  // GET PRESCRIPTION BY ID
  // ADMIN, DENTIST, NURSE
  // =====================================================

  @Get(':id')
  @Roles(Role.ADMIN, Role.DENTIST, Role.NURSE)
  @ApiOperation({
    summary: 'Get prescription by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Prescription successfully retrieved',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  findOne(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.prescriptionsService.findOne(id);
  }

  // =====================================================
  // UPDATE PRESCRIPTION
  // ADMIN, DENTIST
  // =====================================================

  @Patch(':id')
  @Roles(Role.ADMIN, Role.DENTIST)
  @ApiOperation({
    summary: 'Update prescription',
  })
  @ApiResponse({
    status: 200,
    description: 'Prescription successfully updated',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - admin or dentist access required',
  })
  update(
    @Param('id', ParseIntPipe)
    id: number,
    @Body() dto: UpdatePrescriptionDto,
    @Req() req: any,
  ) {
    return this.prescriptionsService.update(id, dto, req.user);
  }
}