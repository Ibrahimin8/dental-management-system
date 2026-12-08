import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { Role } from '@prisma/client';

import { TreatmentsService } from './treatments.service';
import { CreateTreatmentDto } from './dto/create-treatment.dto';
import { UpdateTreatmentDto } from './dto/update-treatment.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('treatments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TreatmentsController {
  constructor(
    private readonly treatmentsService: TreatmentsService,
  ) {}

  /**
   * Create a treatment
   *
   * POST /api/treatments
   *
   * Allowed:
   * ADMIN
   * DENTIST
   */
  @Post()
  @Roles(Role.ADMIN, Role.DENTIST)
  create(
    @Body() dto: CreateTreatmentDto,
  ) {
    return this.treatmentsService.create(dto);
  }

  /**
   * Get all treatments
   *
   * GET /api/treatments
   *
   * Allowed:
   * ADMIN
   * DENTIST
   * NURSE
   */
  @Get()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  findAll() {
    return this.treatmentsService.findAll();
  }

  /**
   * Get treatments by treatment plan
   *
   * GET /api/treatments/plan/:treatmentPlanId
   *
   * Allowed:
   * ADMIN
   * DENTIST
   * NURSE
   */
  @Get('plan/:treatmentPlanId')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  findByPlan(
    @Param(
      'treatmentPlanId',
      ParseIntPipe,
    )
    treatmentPlanId: number,
  ) {
    return this.treatmentsService.findByPlan(
      treatmentPlanId,
    );
  }

  /**
   * Get one treatment
   *
   * GET /api/treatments/:id
   *
   * Allowed:
   * ADMIN
   * DENTIST
   * NURSE
   */
  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
  )
  findOne(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.treatmentsService.findOne(id);
  }

  /**
   * Update a treatment
   *
   * PATCH /api/treatments/:id
   *
   * Allowed:
   * ADMIN
   * DENTIST
   */
  @Patch(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
  )
  update(
    @Param('id', ParseIntPipe)
    id: number,
    @Body() dto: UpdateTreatmentDto,
  ) {
    return this.treatmentsService.update(
      id,
      dto,
    );
  }

  /**
   * Delete a treatment
   *
   * DELETE /api/treatments/:id
   *
   * Allowed:
   * ADMIN
   * DENTIST
   */
  @Delete(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
  )
  remove(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.treatmentsService.remove(id);
  }
}