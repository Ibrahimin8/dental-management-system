import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMedicineDto {
  @ApiProperty({ example: 'Amoxicillin', description: 'Name of the medicine' })
  @IsString()
  name!: string;

  @ApiPropertyOptional({ example: '500mg capsules', description: 'Dosage form or strength' })
  @IsOptional()
  @IsString()
  dosage?: string;

  @ApiPropertyOptional({ example: 'Antibiotic used to treat bacterial infections', description: 'Description or indications' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 150, description: 'Current stock quantity', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiPropertyOptional({ example: 25.00, description: 'Unit price in ETB', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  unitPrice?: number;
}