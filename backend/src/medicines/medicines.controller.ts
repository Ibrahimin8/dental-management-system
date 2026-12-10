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
import { MedicinesService } from './medicines.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Medicines')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('medicines')
export class MedicinesController {
  constructor(private readonly medicinesService: MedicinesService) {}

  @Post()
  @Roles(Role.ADMIN, Role.DENTIST)
  @ApiOperation({ summary: 'Create a new medicine inventory item' })
  @ApiResponse({ status: 201, description: 'Medicine successfully created' })
  create(@Body() dto: CreateMedicineDto, @Req() req: any) {
    return this.medicinesService.create(dto, req.user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.DENTIST, Role.NURSE, Role.RECEPTIONIST)
  @ApiOperation({ summary: 'Get all medicines' })
  findAll() {
    return this.medicinesService.findAll();
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DENTIST, Role.NURSE, Role.RECEPTIONIST)
  @ApiOperation({ summary: 'Get medicine by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.medicinesService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.DENTIST)
  @ApiOperation({ summary: 'Update medicine details or stock' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMedicineDto,
    @Req() req: any,
  ) {
    return this.medicinesService.update(id, dto, req.user);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a medicine record' })
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.medicinesService.remove(id, req.user);
  }
}