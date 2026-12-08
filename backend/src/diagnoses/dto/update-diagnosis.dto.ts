import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import {
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class UpdateDiagnosisDto {
  @ApiPropertyOptional({
    example: 12,
    description:
      'Optional Dental Record ID associated with this diagnosis',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  dentalRecordId?: number;

  @ApiPropertyOptional({
    example: 'K02.1',
    description:
      'Updated diagnosis code',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  code?: string;

  @ApiPropertyOptional({
    example:
      'Dental caries affecting the dentin of tooth #14',
    description:
      'Updated diagnosis description',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string;

  @ApiPropertyOptional({
    example:
      'Patient advised to proceed with restorative treatment.',
    description:
      'Updated clinical notes or treatment recommendations',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

