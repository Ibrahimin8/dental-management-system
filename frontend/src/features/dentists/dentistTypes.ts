export interface Dentist {
  id: number;

  // Nested user relationship returned by the dentists API.
  user?: {
    id?: number;
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    role?: string | null;
    isActive?: boolean | null;
  } | null;

  firstName?: string;
  lastName?: string;

  name?: string;

  email?: string;
  phone?: string;

  isActive?: boolean;

  [key: string]: unknown;
}