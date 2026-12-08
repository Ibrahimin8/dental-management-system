import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditAction, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';

interface CurrentUser {
  userId: number;
  email: string;
  role: Role;
}

@Injectable()
export class MedicinesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(dto: CreateMedicineDto, currentUser: CurrentUser) {
    const medicine = await this.prisma.medicine.create({
      data: {
        name: dto.name,
        dosage: dto.dosage,
        description: dto.description,
        stock: dto.stock ?? 0,
        unitPrice: dto.unitPrice ?? 0,
      },
    });

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.CREATE,
      'MEDICINE',
      medicine.id,
      `Created medicine record for ${dto.name}`,
    );

    return medicine;
  }

  async findAll() {
    return this.prisma.medicine.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const medicine = await this.prisma.medicine.findUnique({
      where: { id },
    });

    if (!medicine) {
      throw new NotFoundException(`Medicine with ID ${id} not found`);
    }

    return medicine;
  }

  async update(id: number, dto: UpdateMedicineDto, currentUser: CurrentUser) {
    await this.findOne(id);

    const updated = await this.prisma.medicine.update({
      where: { id },
      data: dto,
    });

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.UPDATE,
      'MEDICINE',
      id,
      `Updated medicine ID ${id} (${updated.name})`,
    );

    return updated;
  }

  async remove(id: number, currentUser: CurrentUser) {
    const medicine = await this.findOne(id);

    const deleted = await this.prisma.medicine.delete({
      where: { id },
    });

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.DELETE,
      'MEDICINE',
      id,
      `Deleted medicine ID ${id} (${medicine.name})`,
    );

    return { message: 'Medicine successfully deleted', deleted };
  }
}