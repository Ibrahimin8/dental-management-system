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

import { InvoicesService } from './invoices.service';

import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Invoices')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('invoices')
export class InvoicesController {
  constructor(
    private readonly invoicesService: InvoicesService,
  ) {}

  // ==========================================
  // CREATE INVOICE
  // ==========================================

  @Post()
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Create an invoice',
    description:
      'Creates an invoice and optionally links it to a treatment plan.',
  })
  @ApiResponse({
    status: 201,
    description:
      'Invoice successfully created',
  })
  create(
    @Body() dto: CreateInvoiceDto,
    @Req() req: any,
  ) {
    return this.invoicesService.create(
      dto,
      req.user,
    );
  }

  // ==========================================
  // GET ALL INVOICES
  // ==========================================

  @Get()
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get all invoices',
  })
  findAll() {
    return this.invoicesService.findAll();
  }

  // ==========================================
  // GET INVOICES BY PATIENT
  // ==========================================

  @Get('patient/:patientId')
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get invoices for a patient',
  })
  findByPatient(
    @Param(
      'patientId',
      ParseIntPipe,
    )
    patientId: number,
  ) {
    return this.invoicesService.findByPatient(
      patientId,
    );
  }

  // ==========================================
  // GET INVOICE BY ID
  // ==========================================

  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({
    summary: 'Get invoice by ID',
  })
  findOne(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,
  ) {
    return this.invoicesService.findOne(id);
  }

  // ==========================================
  // UPDATE INVOICE
  // ==========================================

  @Patch(':id')
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
  )
  @ApiOperation({
    summary: 'Update invoice',
    description:
      'Updates an invoice and can associate it with a treatment plan.',
  })
  update(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,
    @Body() dto: UpdateInvoiceDto,
    @Req() req: any,
  ) {
    return this.invoicesService.update(
      id,
      dto,
      req.user,
    );
  }
}

