export const APPOINTMENT_STATUSES = [
  'SCHEDULED',
  'CONFIRMED',
  'CHECKED_IN',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW',
] as const;

export type AppointmentStatus =
  (typeof APPOINTMENT_STATUSES)[number];

export interface AppointmentPatientUser {
  id: number;
  firstName: string;
  lastName: string;
  phone?: string | null;
  email?: string | null;
}

export interface AppointmentPatient {
  id: number;
  patientNumber: string;
  isActive: boolean;
  user?: AppointmentPatientUser | null;
}

export interface AppointmentDentistUser {
  id: number;
  firstName: string;
  lastName: string;
}

export interface AppointmentDentist {
  id: number;
  user?: AppointmentDentistUser | null;
}

export interface Appointment {
  id: number;

  patientId: number;

  dentistId: number;

  date: string;

  reason?: string | null;

  notes?: string | null;

  status: AppointmentStatus;

  createdAt?: string;

  updatedAt?: string;

  patient?: AppointmentPatient | null;

  dentist?: AppointmentDentist | null;
}

export interface CreateAppointmentPayload {
  patientNumber: string;
  dentistId: number;
  date: string;
  reason?: string;
  notes?: string;
}

export interface UpdateAppointmentPayload {
  patientNumber?: string;
  dentistId?: number;
  date?: string;
  reason?: string;
  notes?: string;
}

export interface UpdateAppointmentStatusPayload {
  status: AppointmentStatus;
}