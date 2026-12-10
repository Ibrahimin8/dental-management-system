import {
  Body,
  Controller,
  Delete,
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

import { MedicalHistoryService } from './medical-history.service';
import { CreateMedicalHistoryDto } from './dto/create-medical-history.dto';
import { UpdateMedicalHistoryDto } from './dto/update-medical-history.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Medical History')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('medical-history')
export class MedicalHistoryController {
  constructor(
    private readonly medicalHistoryService: MedicalHistoryService,
  ) {}

  // ==========================================
  // CREATE MEDICAL HISTORY
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Post()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Create medical history record',
  })
  @ApiResponse({
    status: 201,
    description:
      'Medical history successfully created',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions',
  })
  create(
    @Body()
    createMedicalHistoryDto: CreateMedicalHistoryDto,

    @Req() req: any,
  ) {
    return this.medicalHistoryService.create(
      createMedicalHistoryDto,
      req.user,
    );
  }

  // ==========================================
  // GET ALL MEDICAL HISTORY
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Get()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get all medical history records',
  })
  @ApiResponse({
    status: 200,
    description:
      'List of medical history records',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions',
  })
  findAll() {
    return this.medicalHistoryService.findAll();
  }

  // ==========================================
  // GET MEDICAL HISTORY BY PATIENT
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Get('patient/:patientId')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary:
      'Get medical history for a patient',
  })
  @ApiResponse({
    status: 200,
    description:
      'Patient medical history successfully retrieved',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions',
  })
  findByPatient(
    @Param('patientId', ParseIntPipe)
    patientId: number,
  ) {
    return this.medicalHistoryService.findByPatient(
      patientId,
    );
  }

  // ==========================================
  // GET MEDICAL HISTORY BY ID
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get medical history by ID',
  })
  @ApiResponse({
    status: 200,
    description:
      'Medical history successfully retrieved',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions',
  })
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.medicalHistoryService.findOne(id);
  }

  // ==========================================
  // UPDATE MEDICAL HISTORY
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Patch(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Update medical history',
  })
  @ApiResponse({
    status: 200,
    description:
      'Medical history successfully updated',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions',
  })
  update(
    @Param('id', ParseIntPipe) id: number,

    @Body()
    updateMedicalHistoryDto: UpdateMedicalHistoryDto,

    @Req() req: any,
  ) {
    return this.medicalHistoryService.update(
      id,
      updateMedicalHistoryDto,
      req.user,
    );
  }

  // ==========================================
  // DELETE MEDICAL HISTORY
  // ADMIN, DENTIST ONLY
  // ==========================================

  @Delete(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
  )
  @ApiOperation({
    summary:
      'Delete medical history record',
  })
  @ApiResponse({
    status: 200,
    description:
      'Medical history successfully deleted',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin or dentist access required',
  })
  remove(
    @Param('id', ParseIntPipe) id: number,

    @Req() req: any,
  ) {
    return this.medicalHistoryService.remove(
      id,
      req.user,
    );
  }
}