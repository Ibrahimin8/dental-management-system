import {
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class UpdatePrescriptionDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  medicine?: string;

  @IsOptional()
  @IsString()
  dosage?: string;

  @IsOptional()
  @IsString()
  frequency?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsString()
  instructions?: string;
}