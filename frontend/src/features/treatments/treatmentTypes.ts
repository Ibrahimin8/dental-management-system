export type TreatmentStatus =
  | "PLANNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface TreatmentDentistUser {
  id: number;

  firstName: string;

  lastName: string;
}

export interface TreatmentDentist {
  id: number;

  user?: TreatmentDentistUser | null;
}

export interface TreatmentDentalRecord {
  id: number;

  patientId: number;

  dentistId: number;

  toothNumber?: string | null;

  examination?: string | null;

  diagnosis?: string | null;

  clinicalNotes?: string | null;

  createdAt: string;

  updatedAt: string;
}

export interface TreatmentPlanSummary {
  id: number;

  patientId: number;

  name: string;

  description?: string | null;

  status:
    | "ACTIVE"
    | "COMPLETED"
    | "CANCELLED";

  totalCost: number | string;

  createdAt: string;

  updatedAt: string;
}

export interface Treatment {
  id: number;

  dentalRecordId?: number | null;

  treatmentPlanId?: number | null;

  dentistId: number;

  name: string;

  description?: string | null;

  cost: number | string;

  status: TreatmentStatus;

  performedAt?: string | null;

  createdAt: string;

  updatedAt: string;

  dentist?: TreatmentDentist | null;

  dentalRecord?: TreatmentDentalRecord | null;

  treatmentPlan?:
    | TreatmentPlanSummary
    | null;
}

export interface CreateTreatmentPayload {
  dentistId: number;

  dentalRecordId?: number;

  treatmentPlanId?: number;

  name: string;

  description?: string;

  cost: number;

  status?: TreatmentStatus;

  performedAt?: string;
}

export interface UpdateTreatmentPayload {
  dentistId?: number;

  dentalRecordId?: number | null;

  treatmentPlanId?: number | null;

  name?: string;

  description?: string;

  cost?: number;

  status?: TreatmentStatus;

  performedAt?: string | null;
}