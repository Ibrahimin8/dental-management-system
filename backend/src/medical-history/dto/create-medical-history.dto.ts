import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateMedicalHistoryDto {
  @IsInt()
  @Min(1)
  patientId!: number;

  @IsString()
  @MinLength(2)
  condition!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  diagnosedDate?: string;
}