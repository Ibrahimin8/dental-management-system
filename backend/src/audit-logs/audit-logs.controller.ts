import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { Role } from '@prisma/client';

import { AuditLogsService } from './audit-logs.service';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Audit Logs')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('audit-logs')
export class AuditLogsController {
  constructor(
    private readonly auditLogsService: AuditLogsService,
  ) {}

  // ==========================================
  // CREATE
  // ADMIN ONLY
  // ==========================================

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Create an audit log',
  })
  @ApiResponse({
    status: 201,
    description:
      'Audit log successfully created',
  })
  create(
    @Body() dto: CreateAuditLogDto,
  ) {
    return this.auditLogsService.create(dto);
  }

  // ==========================================
  // GET ALL
  // ADMIN ONLY
  // ==========================================

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get all audit logs',
  })
  findAll() {
    return this.auditLogsService.findAll();
  }

  // ==========================================
  // GET BY USER
  // ADMIN ONLY
  // ==========================================

  @Get('user/:userId')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get audit logs by user',
  })
  findByUser(
    @Param('userId', ParseIntPipe)
    userId: number,
  ) {
    return this.auditLogsService.findByUser(
      userId,
    );
  }

  // ==========================================
  // GET BY ENTITY
  // ADMIN ONLY
  // ==========================================

  @Get('entity/:entity')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get audit logs by entity',
  })
  findByEntity(
    @Param('entity')
    entity: string,
  ) {
    return this.auditLogsService.findByEntity(
      entity,
    );
  }

  // ==========================================
  // GET BY ID
  // ==========================================

  @Get(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get audit log by ID',
  })
  findOne(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.auditLogsService.findOne(id);
  }
}