import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import { TreatmentPlanStatus } from '@prisma/client';

export class CreateTreatmentPlanDto {
  @IsInt()              
  @Min(1)
  appointmentId!: number;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TreatmentPlanStatus)
  status?: TreatmentPlanStatus;

  @IsOptional()
  @IsNumber()
  @Min(0)
  totalCost?: number;
}