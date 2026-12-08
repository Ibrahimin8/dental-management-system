import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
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
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Payments')
@ApiBearerAuth( 'access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
  ) {}

  // ==========================================
  // RECORD PAYMENT
  // ADMIN, RECEPTIONIST
  // ==========================================

  @Post()
  @Roles(Role.ADMIN, Role.RECEPTIONIST)
  @ApiOperation({
    summary: 'Record a payment',
    description:
      'Record a payment, update the invoice paid amount, remaining amount, status, and create an audit log.',
  })
  @ApiResponse({
    status: 201,
    description: 'Payment recorded successfully',
  })
  @ApiResponse({
    status: 400,
    description:
      'Invalid payment amount or payment exceeds remaining balance',
  })
  @ApiResponse({
    status: 403,
    description:
      'Forbidden - admin or receptionist access required',
  })
  create(
    @Body() dto: CreatePaymentDto,
    @Req() req: any,
  ) {
    return this.paymentsService.create(dto, req.user);
  }

  // ==========================================
  // GET ALL PAYMENTS
  // ADMIN, RECEPTIONIST, DENTIST, NURSE
  // ==========================================

  @Get()
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({ summary: 'Get all payments' })
  @ApiResponse({
    status: 200,
    description: 'List of payments',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  findAll() {
    return this.paymentsService.findAll();
  }

  // ==========================================
  // GET PAYMENTS BY INVOICE
  // ADMIN, RECEPTIONIST, DENTIST, NURSE
  // ==========================================

  @Get('invoice/:invoiceId')
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({ summary: 'Get payments for an invoice' })
  @ApiResponse({
    status: 200,
    description:
      'Payments for the invoice successfully retrieved',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  findByInvoice(
    @Param('invoiceId', ParseIntPipe)
    invoiceId: number,
  ) {
    return this.paymentsService.findByInvoice(invoiceId);
  }

  // ==========================================
  // GET PAYMENT BY ID
  // ADMIN, RECEPTIONIST, DENTIST, NURSE
  // ==========================================

  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
    Role.DENTIST,
    Role.NURSE,
  )
  @ApiOperation({ summary: 'Get payment by ID' })
  @ApiResponse({
    status: 200,
    description: 'Payment successfully retrieved',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  findOne(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.paymentsService.findOne(id);
  }
}