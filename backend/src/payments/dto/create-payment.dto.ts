import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

import { PaymentMethod } from '@prisma/client';

export class CreatePaymentDto {
  @ApiProperty({
    example: 1,
    description: 'Invoice ID',
  })
  @IsInt()
  @Min(1)
  invoiceId!: number;

  @ApiProperty({
    example: 3000,
    description: 'Payment amount in ETB',
  })
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @ApiProperty({
    enum: PaymentMethod,
    example: PaymentMethod.CASH,
  })
  @IsEnum(PaymentMethod)
  method!: PaymentMethod;

  @ApiPropertyOptional({
    example: 'REC-0002',
  })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiPropertyOptional({
    example: 'First installment payment notes',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}