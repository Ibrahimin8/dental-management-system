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

import { AppointmentsService } from './appointments.service';

import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Appointments')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('appointments')
export class AppointmentsController {
  constructor(
    private readonly appointmentsService: AppointmentsService,
  ) {}

  // =====================================================
  // CREATE APPOINTMENT
  // ADMIN, DENTIST, NURSE, RECEPTIONIST
  // =====================================================

  @Post()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Create a new appointment',
  })
  @ApiResponse({
    status: 201,
    description: 'Appointment successfully created',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  create(
    @Body() createAppointmentDto: CreateAppointmentDto,
    @Req() req: any,
  ) {
    return this.appointmentsService.create(
      createAppointmentDto,
      req.user,
    );
  }

  // =====================================================
  // GET ALL APPOINTMENTS
  // =====================================================

  @Get()
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Get all appointments',
  })
  @ApiResponse({
    status: 200,
    description: 'List of appointments',
  })
  findAll() {
    return this.appointmentsService.findAll();
  }

  // =====================================================
  // GET APPOINTMENT BY ID
  // =====================================================

  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Get appointment by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Appointment successfully retrieved',
  })
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.appointmentsService.findOne(id);
  }

  // =====================================================
  // UPDATE APPOINTMENT
  // =====================================================

  @Patch(':id')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Update appointment',
  })
  @ApiResponse({
    status: 200,
    description: 'Appointment successfully updated',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAppointmentDto: UpdateAppointmentDto,
    @Req() req: any,
  ) {
    return this.appointmentsService.update(
      id,
      updateAppointmentDto,
      req.user,
    );
  }

  // =====================================================
  // UPDATE APPOINTMENT STATUS
  // =====================================================

  @Patch(':id/status')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Update appointment status',
  })
  @ApiResponse({
    status: 200,
    description: 'Appointment status successfully updated',
  })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStatusDto: UpdateAppointmentStatusDto,
    @Req() req: any,
  ) {
    return this.appointmentsService.updateStatus(
      id,
      updateStatusDto.status,
      req.user,
    );
  }
}

