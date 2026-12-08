import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
} from 'class-validator';

import { AuditAction } from '@prisma/client';

export class CreateAuditLogDto {
  @IsOptional()
  @IsInt()
  userId?: number;

  @IsEnum(AuditAction)
  action!: AuditAction;

  @IsString()
  entity!: string;

  @IsOptional()
  @IsInt()
  entityId?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  ipAddress?: string;
}