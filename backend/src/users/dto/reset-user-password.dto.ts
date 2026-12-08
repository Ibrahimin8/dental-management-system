import {
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class ResetUserPasswordDto {
  /*
   * Optional temporary password.
   *
   * If provided, the backend uses this password.
   *
   * If omitted, the backend generates a secure
   * temporary password automatically.
   */
  @IsOptional()
  @IsString()
  @MinLength(8)
  temporaryPassword?: string;
}