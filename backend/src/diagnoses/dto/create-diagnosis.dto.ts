import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateDiagnosisDto {
  @ApiProperty({
    example: 51,
    description:
      'Appointment ID associated with this diagnosis',
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  appointmentId!: number;

  @ApiProperty({
    example: 1,
    description: 'Patient ID',
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  patientId!: number;

  @ApiPropertyOptional({
    example: 12,
    description:
      'Optional Dental Record ID associated with this diagnosis',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  dentalRecordId?: number;

  @ApiProperty({
    example: 'K02.1',
    description:
      'Diagnosis code (e.g., ICD-10)',
  })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({
    example:
      'Dental caries of dentin on tooth #14',
    description:
      'Detailed description of the diagnosis',
  })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiPropertyOptional({
    example:
      'Patient advised on oral hygiene and scheduled for filling.',
    description:
      'Clinical notes or treatment recommendations',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

