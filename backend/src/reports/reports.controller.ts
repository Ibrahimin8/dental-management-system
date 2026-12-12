import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { Role } from '@prisma/client';

import { ReportsService } from './reports.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Reports')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
  ) {}

  // =====================================================
  // COMPLETE DASHBOARD REPORT
  // =====================================================
  //
  // Includes:
  // 1.  Patient statistics
  // 2.  Dentist statistics
  // 3.  Appointment statistics
  // 4.  Treatment-plan statistics
  // 5.  Treatment statistics
  // 6.  Prescription statistics
  // 7.  Invoice statistics
  // 8.  Payment statistics
  // 9.  Revenue totals
  // 10. Outstanding balance
  // 11. Recent appointments
  // 12. Recent payments
  // 13. Recent audit activity
  //
  // ADMIN, DENTIST, NURSE, RECEPTIONIST
  // =====================================================

  @Get('dashboard')
  @Roles(
    Role.ADMIN,
    Role.DENTIST,
    Role.NURSE,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Get complete dashboard report',
    description:
      'Returns all 13 dashboard/report sections including patient statistics, dentist statistics, appointment statistics, treatment-plan statistics, treatment statistics, prescription statistics, invoice statistics, payment statistics, revenue totals, outstanding balance, recent appointments, recent payments, and recent audit activity.',
  })
  @ApiResponse({
    status: 200,
    description:
      'Complete dashboard report successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description:
      'Unauthorized - valid JWT token required.',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - insufficient permissions.',
  })
  getDashboard() {
    return this.reportsService.getDashboardSummary();
  }
}

