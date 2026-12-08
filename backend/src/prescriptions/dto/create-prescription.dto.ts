import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePrescriptionDto {
  @IsInt()
  @Min(1)
  patientId!: number;

  @IsInt()
  @Min(1)
  dentistId!: number;

  @IsString()
  @MinLength(2)
  medicine!: string;

  @IsString()
  @MinLength(1)
  dosage!: string;

  @IsString()
  @MinLength(1)
  frequency!: string;

  @IsString()
  @MinLength(1)
  duration!: string;

  @IsOptional()
  @IsString()
  instructions?: string;
}