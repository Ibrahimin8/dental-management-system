import {
  IsDateString,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class UpdateMedicalHistoryDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  condition?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  diagnosedDate?: string;
}