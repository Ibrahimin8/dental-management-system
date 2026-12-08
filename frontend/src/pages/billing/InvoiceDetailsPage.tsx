import { useState } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  useGetInvoiceQuery,
} from "../../features/invoices/invoiceApi";

import RecordPaymentModal from "../../features/payments/RecordPaymentModal";

import {
  useAppSelector,
} from "../../hooks/useAppSelector";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

const statusStyles: Record<
  string,
  string
> = {
  UNPAID:
    "bg-red-100 text-red-700",

  PARTIALLY_PAID:
    "bg-yellow-100 text-yellow-700",

  PAID:
    "bg-green-100 text-green-700",

  CANCELLED:
    "bg-gray-100 text-gray-700",
};

export default function InvoiceDetailsPage() {
  const { id } = useParams();

  const invoiceId = Number(id);

  const role = useAppSelector(
    (state) =>
      state.auth.user?.role,
  );

  const canEditInvoice = role === "ADMIN" || role === "RECEPTIONIST";

  const canRecordPayment =
    role === "ADMIN" ||
    role === "RECEPTIONIST";

  const [
    showPaymentModal,
    setShowPaymentModal,
  ] = useState(false);

  const {
    data: invoice,
    isLoading,
    isError,
    error,
  } = useGetInvoiceQuery(
    invoiceId,
    {
      skip:
        !Number.isInteger(
          invoiceId,
        ) ||
        invoiceId <= 0,
    },
  );

  if (isLoading) {
    return (
      <div className="p-6">
        Loading invoice...
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="p-6">
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {getApiErrorMessage(
            error,
            "Invoice not found.",
          )}
        </div>
      </div>
    );
  }

  const patientName =
    invoice.patient?.user
      ? `${invoice.patient.user.firstName} ${invoice.patient.user.lastName}`
      : `Patient #${invoice.patientId}`;

  const total = Number(
    invoice.totalAmount,
  );

  const paid = Number(
    invoice.paidAmount,
  );

  const remaining = Math.max(
    total - paid,
    0,
  );

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/billing"
            className="text-sm text-blue-600 hover:underline"
          >
            ← Billing
          </Link>

          <h1 className="mt-2 text-2xl font-bold">
            Invoice #{invoice.id}
          </h1>

          <p className="text-gray-500">
            Patient: {patientName}
          </p>
        </div>

        <div className="flex gap-3">
          {canEditInvoice && <Link
            to={`/billing/${invoice.id}/edit`}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Edit Invoice
          </Link>}

          {canRecordPayment && invoice.status !== "CANCELLED" && invoice.status !== "PAID" && (
            <button
              type="button"
              onClick={() =>
                setShowPaymentModal(
                  true,
                )
              }
              disabled={
                remaining <= 0
              }
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Record Payment
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Total
          </p>

          <p className="mt-1 text-xl font-bold">
            {total.toFixed(2)}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Paid
          </p>

          <p className="mt-1 text-xl font-bold text-green-600">
            {paid.toFixed(2)}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Remaining
          </p>

          <p className="mt-1 text-xl font-bold text-blue-600">
            {remaining.toFixed(2)}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Status
          </p>

          <p className="mt-1">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[invoice.status]}`}
            >
              {invoice.status}
            </span>
          </p>
        </div>
      </div>

      <div className="rounded-xl border bg-white shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold">
            Line Items
          </h2>
        </div>

        {invoice.items &&
        invoice.items.length >
          0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">
                    Description
                  </th>

                  <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">
                    Qty
                  </th>

                  <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">
                    Unit Price
                  </th>

                  <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">
                    Total
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {invoice.items.map(
                  (item) => (
                    <tr
                      key={item.id}
                    >
                      <td className="px-6 py-4">
                        {
                          item.description
                        }
                      </td>

                      <td className="px-6 py-4">
                        {
                          item.quantity
                        }
                      </td>

                      <td className="px-6 py-4">
                        {Number(
                          item.unitPrice,
                        ).toFixed(2)}
                      </td>

                      <td className="px-6 py-4 font-medium">
                        {Number(
                          item.total,
                        ).toFixed(2)}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-gray-500">
            No itemized line items on
            this invoice.
          </p>
        )}
      </div>

      <div className="rounded-xl border bg-white shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold">
            Payment History
          </h2>
        </div>

        {invoice.payments &&
        invoice.payments.length >
          0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">
                    Date
                  </th>

                  <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">
                    Amount
                  </th>

                  <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">
                    Method
                  </th>

                  <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">
                    Reference
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {invoice.payments.map(
                  (payment) => (
                    <tr
                      key={
                        payment.id
                      }
                    >
                      <td className="px-6 py-4">
                        {new Date(
                          payment.paymentDate,
                        ).toLocaleString()}
                      </td>

                      <td className="px-6 py-4 font-medium">
                        {Number(
                          payment.amount,
                        ).toFixed(2)}
                      </td>

                      <td className="px-6 py-4">
                        {
                          payment.method
                        }
                      </td>

                      <td className="px-6 py-4">
                        {payment.reference ||
                          "—"}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-gray-500">
            No payments recorded yet.
          </p>
        )}
      </div>

      {invoice.notes && (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">
            Notes
          </h2>

          <p className="mt-3 text-gray-600">
            {invoice.notes}
          </p>
        </div>
      )}

      {showPaymentModal && (
        <RecordPaymentModal
          invoice={invoice}
          onClose={() =>
            setShowPaymentModal(
              false,
            )
          }
          onRecorded={() =>
            setShowPaymentModal(
              false,
            )
          }
        />
      )}
    </div>
  );
}
