export type UserRole =
  | "ADMIN"
  | "DENTIST"
  | "NURSE"
  | "RECEPTIONIST"
  | "PATIENT";

export interface User {
  id: number;

  email: string;

  role: UserRole;

  firstName?: string;

  lastName?: string;

  phone?: string | null;

  name?: string;

  isActive: boolean;

  mustChangePassword: boolean;

  lastLoginAt?: string | null;
}

export interface LoginRequest {
  email: string;

  password: string;
}

export interface LoginResponse {
  accessToken: string;

  refreshToken?: string;

  user: User;
}