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
import { DiagnosesService } from './diagnoses.service';
import { CreateDiagnosisDto } from './dto/create-diagnosis.dto';
import { UpdateDiagnosisDto } from './dto/update-diagnosis.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Diagnoses')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('diagnoses')
export class DiagnosesController {
  constructor(private readonly diagnosesService: DiagnosesService) {}

  @Post()
  @Roles(Role.ADMIN, Role.DENTIST)
  @ApiOperation({ summary: 'Create a new diagnosis record' })
  @ApiResponse({ status: 201, description: 'Diagnosis successfully created' })
  create(@Body() dto: CreateDiagnosisDto, @Req() req: any) {
    return this.diagnosesService.create(dto, req.user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.DENTIST, Role.NURSE)
  @ApiOperation({ summary: 'Get all diagnoses' })
  findAll() {
    return this.diagnosesService.findAll();
  }

  @Get('patient/:patientId')
  @Roles(Role.ADMIN, Role.DENTIST, Role.NURSE)
  @ApiOperation({ summary: 'Get diagnoses by patient ID' })
  findByPatient(@Param('patientId', ParseIntPipe) patientId: number) {
    return this.diagnosesService.findByPatient(patientId);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DENTIST, Role.NURSE)
  @ApiOperation({ summary: 'Get diagnosis by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.diagnosesService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.DENTIST)
  @ApiOperation({ summary: 'Update diagnosis record' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDiagnosisDto,
    @Req() req: any,
  ) {
    return this.diagnosesService.update(id, dto, req.user);
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.DENTIST)
  @ApiOperation({ summary: 'Delete diagnosis record' })
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.diagnosesService.remove(id, req.user);
  }
}