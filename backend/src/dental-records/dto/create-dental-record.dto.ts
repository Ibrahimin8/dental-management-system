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

export class CreateDentalRecordDto {
  @ApiProperty({
    example: 51,
    description:
      'Appointment ID associated with this dental record',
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
  patientId!: number;

  @ApiProperty({
    example: 1,
    description: 'Dentist ID',
  })
  @IsInt()
  @Min(1)
  dentistId!: number;

  @ApiPropertyOptional({
    example: '16',
    description: 'Tooth number',
  })
  @IsOptional()
  @IsString()
  toothNumber?: string;

  @ApiPropertyOptional({
    example: 'Caries detected on upper right molar',
  })
  @IsOptional()
  @IsString()
  examination?: string;

  @ApiPropertyOptional({
    example: 'Dental caries',
  })
  @IsOptional()
  @IsString()
  diagnosis?: string;

  @ApiPropertyOptional({
    example:
      'Patient reports sensitivity to cold.',
  })
  @IsOptional()
  @IsString()
  clinicalNotes?: string;
}

