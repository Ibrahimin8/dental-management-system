export type InvoiceStatus =
  | "UNPAID"
  | "PARTIALLY_PAID"
  | "PAID"
  | "CANCELLED";

export type PaymentMethod =
  | "CASH"
  | "CARD"
  | "BANK_TRANSFER"
  | "MOBILE_MONEY"
  | "OTHER";

// ============================================================
// INVOICE USER SUMMARY
// ============================================================

export interface InvoiceUserSummary {
  id: number;
  firstName: string;
  lastName: string;
  email?: string | null;
}

// ============================================================
// INVOICE PATIENT
// ============================================================

export interface InvoicePatient {
  id: number;
  patientNumber?: string;
  user?: InvoiceUserSummary | null;
}

// ============================================================
// INVOICE TREATMENT PLAN SUMMARY
// ============================================================

export interface InvoiceTreatmentPlan {
  id: number;
  appointmentId: number;
  patientId: number;
  name: string;
  description?: string | null;
  status?: string | null;
  totalCost: number | string;
  createdAt?: string;
  updatedAt?: string;
}

// ============================================================
// INVOICE ITEM
// ============================================================

export interface InvoiceItem {
  id: number;
  invoiceId?: number;
  description: string;
  quantity: number;
  unitPrice: number | string;
  total: number | string;
}

// ============================================================
// INVOICE PAYMENT
// ============================================================

export interface InvoicePayment {
  id: number;
  invoiceId: number;
  amount: number | string;
  paymentDate: string;
  method: PaymentMethod;
  reference?: string | null;
  notes?: string | null;
}

// ============================================================
// INVOICE
// ============================================================

export interface Invoice {
  id: number;

  patientId: number;

  /**
   * Direct relationship to a treatment plan.
   *
   * This is nullable because invoices can still exist
   * without being associated with a treatment plan.
   */
  treatmentPlanId?: number | null;

  invoiceDate: string;

  totalAmount: number | string;

  paidAmount: number | string;

  /**
   * Optional calculated value returned by the backend.
   * The frontend can also calculate this when necessary.
   */
  remainingAmount?: number | string;

  status: InvoiceStatus;

  notes?: string | null;

  createdAt: string;

  updatedAt: string;

  patient?: InvoicePatient | null;

  treatmentPlan?: InvoiceTreatmentPlan | null;

  items?: InvoiceItem[];

  payments?: InvoicePayment[];
}

// ============================================================
// CREATE INVOICE ITEM PAYLOAD
// ============================================================

export interface CreateInvoiceItemPayload {
  description: string;
  quantity?: number;
  unitPrice: number;
}

// ============================================================
// CREATE INVOICE PAYLOAD
// ============================================================

export interface CreateInvoicePayload {
  patientId: number;

  /**
   * Optional treatment plan to associate with the invoice.
   */
  treatmentPlanId?: number;

  totalAmount: number;

  notes?: string;

  invoiceDate?: string;

  items?: CreateInvoiceItemPayload[];
}

// ============================================================
// UPDATE INVOICE PAYLOAD
// ============================================================

export interface UpdateInvoicePayload {
  /**
   * Optional treatment plan association.
   *
   * Set to a number to associate an invoice.
   * Set to null to remove the association.
   */
  treatmentPlanId?: number | null;

  totalAmount?: number;

  notes?: string;
}

/*
 * paidAmount is intentionally left out.
 *
 * The backend supports payment operations separately,
 * so the frontend should use the Payments flow instead
 * of directly changing paidAmount on an invoice.
 */

// ============================================================
// INVOICE FILTERS
// ============================================================

export interface InvoiceFilters {
  search?: string;
  status?: InvoiceStatus;
  patientId?: number;
  treatmentPlanId?: number;
}

// ============================================================
// PAYMENT FILTERS
// ============================================================

export interface PaymentFilters {
  search?: string;
  method?: PaymentMethod;
  invoiceId?: number;
}

