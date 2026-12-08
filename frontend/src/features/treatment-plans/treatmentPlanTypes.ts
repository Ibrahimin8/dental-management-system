/**
 * ============================================================
 * TREATMENT PLAN STATUS
 * ============================================================
 */

export type TreatmentPlanStatus =
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";

/**
 * ============================================================
 * APPOINTMENT TYPES
 * ============================================================
 *
 * A treatment plan is now linked directly to an appointment.
 * The appointment contains the patient and dentist context
 * from which the treatment plan was created.
 */

export type TreatmentPlanAppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "CHECKED_IN"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export type TreatmentPlanAppointmentType =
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

export interface TreatmentPlanAppointmentPatientUser {
  id: number;

  firstName: string;

  lastName: string;

  email?: string | null;

  phone?: string | null;
}

export interface TreatmentPlanAppointmentPatient {
  id: number;

  patientNumber: string;

  isActive?: boolean;

  user?: TreatmentPlanAppointmentPatientUser | null;
}

export interface TreatmentPlanAppointmentDentistUser {
  id: number;

  firstName: string;

  lastName: string;

  email?: string | null;
}

export interface TreatmentPlanAppointmentDentist {
  id: number;

  user?: TreatmentPlanAppointmentDentistUser | null;
}

export interface TreatmentPlanAppointment {
  id: number;

  patientId: number;

  dentistId: number;

  date: string;

  duration: number;

  reason?: string | null;

  type: TreatmentPlanAppointmentType;

  status: TreatmentPlanAppointmentStatus;

  notes?: string | null;

  patient?: TreatmentPlanAppointmentPatient | null;

  dentist?: TreatmentPlanAppointmentDentist | null;

  createdAt?: string;

  updatedAt?: string;
}

/**
 * ============================================================
 * PATIENT
 * ============================================================
 */

export interface TreatmentPlanPatientUser {
  id: number;

  firstName: string;

  lastName: string;

  email?: string | null;

  phone?: string | null;
}

export interface TreatmentPlanPatient {
  id: number;

  patientNumber?: string;

  isActive?: boolean;

  user?: TreatmentPlanPatientUser | null;
}

/**
 * ============================================================
 * TREATMENT
 * ============================================================
 *
 * IMPORTANT:
 *
 * The current Prisma model uses dentalRecordId.
 *
 * Older frontend code used patientRecordId.
 * That old property should NOT be used anymore.
 */

export interface TreatmentPlanTreatment {
  id: number;

  dentalRecordId?: number | null;

  treatmentPlanId?: number | null;

  dentistId: number;

  name: string;

  description?: string | null;

  cost: number | string;

  status?: string;

  performedAt?: string | null;

  createdAt?: string;

  updatedAt?: string;
}

/**
 * ============================================================
 * TREATMENT PLAN
 * ============================================================
 *
 * Relationship:
 *
 * Appointment
 *      ↓
 * TreatmentPlan
 *      ↓
 * Treatments
 *
 * patientId and appointmentId are both required when creating
 * a treatment plan.
 */

export interface TreatmentPlan {
  id: number;

  appointmentId: number;

  patientId: number;

  name: string;

  description?: string | null;

  status: TreatmentPlanStatus;

  totalCost: number | string;

  createdAt: string;

  updatedAt: string;

  /**
   * Linked appointment.
   */
  appointment?: TreatmentPlanAppointment | null;

  /**
   * Linked patient.
   */
  patient?: TreatmentPlanPatient | null;

  /**
   * Treatments allocated to this plan.
   */
  treatments?: TreatmentPlanTreatment[];
}

/**
 * ============================================================
 * CREATE TREATMENT PLAN PAYLOAD
 * ============================================================
 *
 * appointmentId is required because the backend now requires
 * every treatment plan to belong to an appointment.
 *
 * patientId is also required.
 *
 * The frontend will later select the appointment first and
 * derive the patient from that appointment.
 */

export interface CreateTreatmentPlanPayload {
  appointmentId: number;

  patientId: number;

  name: string;

  description?: string;

  status?: TreatmentPlanStatus;

  totalCost?: number;
}

/**
 * ============================================================
 * UPDATE TREATMENT PLAN PAYLOAD
 * ============================================================
 *
 * Appointment and patient relationships are intentionally not
 * editable here.
 *
 * The treatment plan remains attached to the original clinical
 * appointment after creation.
 */

export interface UpdateTreatmentPlanPayload {
  name?: string;

  description?: string;

  status?: TreatmentPlanStatus;

  totalCost?: number;
}

/**
 * ============================================================
 * TREATMENT PLAN BUDGET
 * ============================================================
 */

export interface TreatmentPlanBudget {
  planAmount: number;

  allocatedAmount: number;

  remainingAmount: number;

  percentageUsed: number;
}

/** Billing budget returned by GET /treatment-plans/:id/budget. */
export interface TreatmentPlanBillingBudget {
  treatmentPlanId: number;
  status: TreatmentPlanStatus;
  totalCost: number | string;
  invoicedAmount: number | string;
  remainingAmount: number | string;
  canInvoice: boolean;
}
