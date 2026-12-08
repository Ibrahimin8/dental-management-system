import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

import { NotificationType } from '@prisma/client';

export class CreateNotificationDto {
  @IsInt()
  @Min(1)
  userId!: number;

  @IsEnum(NotificationType)
  type!: NotificationType;

  @IsString()
  @MinLength(2)
  title!: string;

  @IsString()
  @MinLength(2)
  message!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  entityId?: number;

  @IsOptional()
  @IsString()
  entityType?: string;
}