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

export class CreateTreatmentDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  dentalRecordId?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  treatmentPlanId?: number;

  @IsInt()
  @Min(1)
  dentistId!: number;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Min(0)
  cost!: number;

  @IsOptional()
  @IsEnum(TreatmentStatus)
  status?: TreatmentStatus;

  @IsOptional()
  @IsString()
  performedAt?: string;
}