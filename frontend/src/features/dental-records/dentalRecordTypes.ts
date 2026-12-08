export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "CHECKED_IN"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export type AppointmentType =
  | "CONSULTATION"
  | "FOLLOW_UP"
  | "CLEANING"
  | "FILLING"
  | "EXTRACTION"
  | "ROOT_CANAL"
  | "CROWN"
  | "BRIDGE"
  | "ORTHODONTIC"
  | "EMERGENCY"
  | "OTHER";

/* ============================================================
   APPOINTMENT USER
============================================================ */

export interface DentalRecordAppointmentUser {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
}

/* ============================================================
   APPOINTMENT PATIENT
============================================================ */

export interface DentalRecordAppointmentPatient {
  id: number;
  patientNumber: string;
  user?: DentalRecordAppointmentUser | null;
}

/* ============================================================
   APPOINTMENT DENTIST
============================================================ */

export interface DentalRecordAppointmentDentist {
  id: number;
  user?: DentalRecordAppointmentUser | null;
}

/* ============================================================
   APPOINTMENT
============================================================ */

export interface DentalRecordAppointment {
  id: number;

  patientId: number;

  dentistId: number;

  date: string;

  duration?: number;

  reason?: string | null;

  type?: AppointmentType;

  status?: AppointmentStatus;

  notes?: string | null;

  patient?: DentalRecordAppointmentPatient | null;

  dentist?: DentalRecordAppointmentDentist | null;

  createdAt?: string;

  updatedAt?: string;
}

/* ============================================================
   PATIENT USER
============================================================ */

export interface DentalRecordPatientUser {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
}

/* ============================================================
   PATIENT
============================================================ */

export interface DentalRecordPatient {
  id: number;

  patientNumber: string;

  user?: DentalRecordPatientUser | null;

  isActive?: boolean;
}

/* ============================================================
   DENTIST USER
============================================================ */

export interface DentalRecordDentistUser {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
}

/* ============================================================
   DENTIST
============================================================ */

export interface DentalRecordDentist {
  id: number;

  user?: DentalRecordDentistUser | null;
}

/* ============================================================
   TREATMENT
============================================================ */

export interface DentalRecordTreatment {
  id: number;

  [key: string]: unknown;
}

/* ============================================================
   DIAGNOSIS
============================================================ */

export interface DentalRecordDiagnosis {
  id: number;

  appointmentId?: number;

  patientId?: number;

  dentalRecordId?: number | null;

  dentistId?: number;

  code?: string;

  description?: string;

  notes?: string | null;

  createdAt?: string;

  updatedAt?: string;
}

/* ============================================================
   DENTAL RECORD
============================================================ */

export interface DentalRecord {
  id: number;

  appointmentId: number;

  patientId: number;

  dentistId: number;

  toothNumber?: string | null;

  examination?: string | null;

  diagnosis?: string | null;

  clinicalNotes?: string | null;

  createdAt: string;

  updatedAt?: string;

  appointment?: DentalRecordAppointment | null;

  patient?: DentalRecordPatient | null;

  dentist?: DentalRecordDentist | null;

  treatments?: DentalRecordTreatment[];

  diagnoses?: DentalRecordDiagnosis[];
}

/* ============================================================
   CREATE PAYLOAD
============================================================ */

export interface CreateDentalRecordPayload {
  appointmentId: number;

  patientId: number;

  dentistId: number;

  toothNumber?: string;

  examination?: string;

  diagnosis?: string;

  clinicalNotes?: string;
}

/* ============================================================
   UPDATE PAYLOAD
============================================================ */

/*
 * Appointment, patient, and dentist are intentionally not
 * included here.
 *
 * The backend update endpoint only allows clinical fields
 * to be changed.
 */
export interface UpdateDentalRecordPayload {
  toothNumber?: string;

  examination?: string;

  diagnosis?: string;

  clinicalNotes?: string;
}