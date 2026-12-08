import type {
  Invoice,
  InvoicePatient,
  InvoicePayment,
  PaymentMethod,
} from "../invoices/invoiceTypes";

export type { PaymentMethod };

export interface Payment
  extends InvoicePayment {
  invoice?: Invoice | null;
}

export interface CreatePaymentPayload {
  invoiceId: number;

  amount: number;

  method: PaymentMethod;

  reference?: string;

  notes?: string;
}

/*
 * The backend returns more than the
 * created Payment row -- it also returns
 * an updated invoice summary in the same
 * response, computed inside the same
 * transaction.
 */
export interface RecordPaymentResponse {
  message: string;

  payment: Payment;

  invoice: {
    id: number;

    patientId: number;

    totalAmount: number;

    paidAmount: number;

    remainingAmount: number;

    status: Invoice["status"];
  };

  patient: InvoicePatient;

  payments: InvoicePayment[];
}