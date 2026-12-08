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

import { TreatmentPlansService } from './treatment-plans.service';
import { CreateTreatmentPlanDto } from './dto/create-treatment-plan.dto';
import { UpdateTreatmentPlanDto } from './dto/update-treatment-plan.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Treatment Plans')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('treatment-plans')
export class TreatmentPlansController {
  constructor(
    private readonly treatmentPlansService: TreatmentPlansService,
  ) {}

  // =====================================================
  // CREATE
  // ADMIN, DENTIST
  // =====================================================

  @Post()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
  )
  @ApiOperation({
    summary: 'Create a treatment plan',
  })
  @ApiResponse({
    status: 201,
    description:
      'Treatment plan successfully created',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin or dentist access required',
  })
  create(
    @Body()
    dto: CreateTreatmentPlanDto,
    @Req() req: any,
  ) {
    return this.treatmentPlansService.create(
      dto,
      req.user,
    );
  }

  // =====================================================
  // GET ALL
  // ADMIN, DENTIST, NURSE
  // =====================================================

  @Get()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get all treatment plans',
  })
  @ApiResponse({
    status: 200,
    description:
      'List of treatment plans',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions',
  })
  findAll() {
    return this.treatmentPlansService.findAll();
  }

  // =====================================================
  // GET BY PATIENT
  // ADMIN, DENTIST, NURSE
  // =====================================================

  @Get('patient/:patientId')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary:
      'Get treatment plans for a patient',
  })
  @ApiResponse({
    status: 200,
    description:
      'Patient treatment plans successfully retrieved',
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
    return this.treatmentPlansService.findByPatient(
      patientId,
    );
  }

  // =====================================================
  // GET BILLING BUDGET
  // ADMIN, RECEPTIONIST, DENTIST, NURSE
  // Must be registered before GET :id
  // =====================================================

  @Get(':id/budget')
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get remaining invoice budget for a treatment plan',
    description:
      'Returns total plan cost, non-cancelled invoice allocation, and remaining billable budget.',
  })
  @ApiResponse({
    status: 200,
    description: 'Treatment plan billing budget retrieved',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid treatment plan ID',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  @ApiResponse({
    status: 404,
    description: 'Treatment plan not found',
  })
  getBudget(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.treatmentPlansService.calculateTreatmentPlanBudget(id);
  }

  // =====================================================
  // GET BY ID
  // ADMIN, DENTIST, NURSE
  // =====================================================

  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get treatment plan by ID',
  })
  @ApiResponse({
    status: 200,
    description:
      'Treatment plan successfully retrieved',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions',
  })
  findOne(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.treatmentPlansService.findOne(
      id,
    );
  }

  // =====================================================
  // UPDATE
  // ADMIN, DENTIST
  // =====================================================

  @Patch(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
  )
  @ApiOperation({
    summary: 'Update treatment plan',
  })
  @ApiResponse({
    status: 200,
    description:
      'Treatment plan successfully updated',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin or dentist access required',
  })
  update(
    @Param('id', ParseIntPipe)
    id: number,
    @Body()
    dto: UpdateTreatmentPlanDto,
    @Req() req: any,
  ) {
    return this.treatmentPlansService.update(
      id,
      dto,
      req.user,
    );
  }

  // =====================================================
  // DELETE
  // ADMIN ONLY
  // =====================================================

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Delete a treatment plan',
    description:
      'Deletes a treatment plan only when it has no associated treatments or invoices.',
  })
  @ApiResponse({
    status: 200,
    description:
      'Treatment plan successfully deleted',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin access required',
  })
  @ApiResponse({
    status: 404,
    description:
      'Treatment plan not found',
  })
  @ApiResponse({
    status: 409,
    description:
      'Treatment plan cannot be deleted because it has treatments or invoices',
  })
  remove(
    @Param('id', ParseIntPipe)
    id: number,
    @Req() req: any,
  ) {
    return this.treatmentPlansService.remove(
      id,
      req.user,
    );
  }
}