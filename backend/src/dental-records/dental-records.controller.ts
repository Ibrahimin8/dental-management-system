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

import { DentalRecordsService } from './dental-records.service';
import { CreateDentalRecordDto } from './dto/create-dental-record.dto';
import { UpdateDentalRecordDto } from './dto/update-dental-record.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Dental Records')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dental-records')
export class DentalRecordsController {
  constructor(
    private readonly dentalRecordsService: DentalRecordsService,
  ) {}

  // ==========================================
  // CREATE DENTAL RECORD
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Post()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Create dental record',
  })
  @ApiResponse({
    status: 201,
    description: 'Dental record successfully created',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  create(
    @Body() dto: CreateDentalRecordDto,
    @Req() req: any,
  ) {
    return this.dentalRecordsService.create(
      dto,
      req.user,
    );
  }

  // ==========================================
  // GET ALL DENTAL RECORDS
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Get()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get all dental records',
  })
  @ApiResponse({
    status: 200,
    description: 'List of dental records',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  findAll() {
    return this.dentalRecordsService.findAll();
  }

  // ==========================================
  // GET DENTAL RECORDS BY PATIENT
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Get('patient/:patientId')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get dental records by patient',
  })
  @ApiResponse({
    status: 200,
    description:
      'Patient dental records successfully retrieved',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  findByPatient(
    @Param('patientId', ParseIntPipe)
    patientId: number,
  ) {
    return this.dentalRecordsService.findByPatient(
      patientId,
    );
  }

  // ==========================================
  // GET DENTAL RECORDS BY DENTIST
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Get('dentist/:dentistId')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get dental records by dentist',
  })
  @ApiResponse({
    status: 200,
    description:
      'Dentist dental records successfully retrieved',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  findByDentist(
    @Param('dentistId', ParseIntPipe)
    dentistId: number,
  ) {
    return this.dentalRecordsService.findByDentist(
      dentistId,
    );
  }

  // ==========================================
  // GET DENTAL RECORD BY ID
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get dental record by ID',
  })
  @ApiResponse({
    status: 200,
    description:
      'Dental record successfully retrieved',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  findOne(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.dentalRecordsService.findOne(id);
  }

  // ==========================================
  // UPDATE DENTAL RECORD
  // ADMIN, DENTIST, NURSE
  // ==========================================

  @Patch(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Update dental record',
  })
  @ApiResponse({
    status: 200,
    description:
      'Dental record successfully updated',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions',
  })
  update(
    @Param('id', ParseIntPipe)
    id: number,

    @Body()
    dto: UpdateDentalRecordDto,

    @Req() req: any,
  ) {
    return this.dentalRecordsService.update(
      id,
      dto,
      req.user,
    );
  }

  // ==========================================
  // DELETE DENTAL RECORD
  // ADMIN, DENTIST ONLY
  // ==========================================

  @Delete(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
  )
  @ApiOperation({
    summary: 'Delete dental record',
  })
  @ApiResponse({
    status: 200,
    description:
      'Dental record successfully deleted',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin or dentist access required',
  })
  remove(
    @Param('id', ParseIntPipe)
    id: number,

    @Req() req: any,
  ) {
    return this.dentalRecordsService.remove(
      id,
      req.user,
    );
  }
}

