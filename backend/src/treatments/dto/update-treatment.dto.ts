import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

import { TreatmentStatus } from '@prisma/client';

export class UpdateTreatmentDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  dentistId?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  dentalRecordId?: number | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  treatmentPlanId?: number | null;

  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cost?: number;

  @IsOptional()
  @IsEnum(TreatmentStatus)
  status?: TreatmentStatus;

  @IsOptional()
  @IsString()
  performedAt?: string | null;
}