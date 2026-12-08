export const PATIENT_GENDERS = [
  "MALE",
  "FEMALE",
  "OTHER",
] as const;

export type PatientGender =
  (typeof PATIENT_GENDERS)[number];

export interface PatientUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role: string;
  isActive: boolean;
}

export interface Patient {
  id: number;

  userId?: number | null;

  patientNumber: string;

  dateOfBirth?: string | null;

  gender?: PatientGender | null;

  address?: string | null;

  city?: string | null;

  emergencyContact?: string | null;

  emergencyPhone?: string | null;

  bloodType?: string | null;

  allergies?: string | null;

  occupation?: string | null;

  notes?: string | null;

  isActive: boolean;

  createdAt?: string;

  updatedAt?: string;

  user?: PatientUser | null;

  appointments?: unknown[];

  dentalRecords?: unknown[];

  medicalHistories?: unknown[];

  treatmentPlans?: unknown[];

  prescriptions?: unknown[];

  invoices?: unknown[];

  diagnoses?: unknown[];
}

export interface CreatePatientPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: PatientGender;
  address?: string;
  city?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  bloodType?: string;
  allergies?: string;
  occupation?: string;
  notes?: string;
}
export interface UpdatePatientPayload {
  patientNumber?: string;

  firstName?: string;

  lastName?: string;

  email?: string;

  phone?: string;

  dateOfBirth?: string;

  gender?: PatientGender;

  address?: string;

  city?: string;

  emergencyContact?: string;

  emergencyPhone?: string;

  bloodType?: string;

  allergies?: string;

  occupation?: string;

  notes?: string;
}

export interface PatientStatusResponse {
  message: string;

  patient: Patient;

  patientId: number;

  patientNumber: string;

  isActive: boolean;
}

