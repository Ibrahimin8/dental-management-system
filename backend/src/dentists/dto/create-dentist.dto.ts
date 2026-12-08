import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateDentistDto {
  // ============================================================
  // EXISTING DENTIST USER
  // ============================================================
  //
  // Use this when a User has already been created through:
  //
  // POST /api/users
  //
  // The existing user's role MUST be DENTIST.
  //
  // Example:
  //
  // {
  //   "userId": 8,
  //   "specialization": "Orthodontics",
  //   "licenseNumber": "DEN-008"
  // }
  //
  // ============================================================

  @IsOptional()
  @IsInt()
  userId?: number;

  // ============================================================
  // NEW DENTIST USER
  // ============================================================
  //
  // These fields are used when userId is NOT supplied.
  //
  // A new User with role DENTIST will automatically be created.
  //
  // ============================================================

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  firstName?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  lastName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  // ============================================================
  // OPTIONAL INITIAL PASSWORD
  // ============================================================
  //
  // If omitted when creating a new user, the service generates
  // a secure temporary password automatically.
  //
  // ============================================================

  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;

  // ============================================================
  // DENTIST PROFILE INFORMATION
  // ============================================================

  @IsOptional()
  @IsString()
  specialization?: string;

  @IsOptional()
  @IsString()
  licenseNumber?: string;
}