export const USER_ROLES = [
  "ADMIN",
  "DENTIST",
  "NURSE",
  "RECEPTIONIST",
  "PATIENT",
] as const;

export type UserRole =
  (typeof USER_ROLES)[number];

export interface User {
  id: number;

  firstName: string;

  lastName: string;

  email: string;

  phone?: string | null;

  role: UserRole;

  isActive: boolean;

  /*
   * True when the user must change their
   * temporary password after login.
   */
  mustChangePassword: boolean;

  lastLoginAt?: string | null;

  createdAt: string;

  updatedAt: string;
}

/*
 * ============================================================
 * CREATE USER
 * ============================================================
 */

export interface CreateUserPayload {
  firstName: string;

  lastName: string;

  email: string;

  /*
   * Optional because the backend can automatically
   * generate a temporary password for dentists.
   */
  password?: string;

  phone?: string;

  role: UserRole;
}

/*
 * ============================================================
 * UPDATE USER
 * ============================================================
 */

export interface UpdateUserPayload {
  firstName?: string;

  lastName?: string;

  email?: string;

  password?: string;

  phone?: string;

  role?: UserRole;
}

/*
 * ============================================================
 * API RESPONSES
 * ============================================================
 */

export interface UserMutationResponse {
  message: string;

  /*
   * Returned only when the backend generates
   * a temporary password.
   */
  temporaryPassword?: string;

  user: User;
}

/*
 * ============================================================
 * USER LIST RESPONSE
 * ============================================================
 */

export interface UserListResponse {
  users: User[];

  total?: number;
}