export interface DiagnosisUserSummary {
  id: number;

  firstName: string;

  lastName: string;
}

export interface DiagnosisPatient {
  id: number;

  patientNumber?: string;

  user?: DiagnosisUserSummary | null;
}

export interface DiagnosisDentist {
  id: number;

  user?: DiagnosisUserSummary | null;
}

export interface DiagnosisAppointment {
  id: number;

  date: string;

  status: string;

  patientId: number;

  dentistId: number;

  patient?: DiagnosisPatient | null;

  dentist?: DiagnosisDentist | null;
}

export interface DiagnosisDentalRecord {
  id: number;

  appointmentId: number;

  patientId: number;

  dentistId: number;

  toothNumber?: string | null;

  examination?: string | null;

  diagnosis?: string | null;

  clinicalNotes?: string | null;

  createdAt: string;

  updatedAt: string;
}

export interface Diagnosis {
  id: number;

  appointmentId: number;

  patientId: number;

  dentalRecordId?: number | null;

  dentistId: number;

  code: string;

  description: string;

  notes?: string | null;

  createdAt: string;

  updatedAt: string;

  appointment?: DiagnosisAppointment | null;

  patient?: DiagnosisPatient | null;

  dentalRecord?: DiagnosisDentalRecord | null;

  dentist?: DiagnosisDentist | null;
}

export interface CreateDiagnosisPayload {
  appointmentId: number;

  patientId: number;

  dentalRecordId?: number;

  code: string;

  description: string;

  notes?: string;
}

export interface UpdateDiagnosisPayload {
  dentalRecordId?: number;

  code?: string;

  description?: string;

  notes?: string;
}