import {
  IsOptional,
  IsString,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateDentalRecordDto {
  @ApiPropertyOptional({
    example: '16',
  })
  @IsOptional()
  @IsString()
  toothNumber?: string;

  @ApiPropertyOptional({
    example: 'Updated examination',
  })
  @IsOptional()
  @IsString()
  examination?: string;

  @ApiPropertyOptional({
    example: 'Updated diagnosis',
  })
  @IsOptional()
  @IsString()
  diagnosis?: string;

  @ApiPropertyOptional({
    example: 'Updated clinical notes',
  })
  @IsOptional()
  @IsString()
  clinicalNotes?: string;
}

