import { useAppSelector } from "../../hooks/useAppSelector";
import { Link } from "react-router-dom";

import type {
  Invoice,
} from "./invoiceTypes";

interface InvoiceTableProps {
  invoices: Invoice[];
}

const statusStyles: Record<
  Invoice["status"],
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

export default function InvoiceTable({
  invoices,
}: InvoiceTableProps) {
  const role = useAppSelector((state) => state.auth.user?.role);
  const canEdit = role === "ADMIN" || role === "RECEPTIONIST";

  if (invoices.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
        No invoices found.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Invoice
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Patient
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Treatment Plan
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Total
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Paid
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Remaining
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Status
              </th>

              <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {invoices.map(
              (invoice) => {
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
                  invoice.remainingAmount !==
                    undefined
                    ? Number(
                        invoice.remainingAmount,
                      )
                    : total - paid,
                  0,
                );

                return (
                  <tr key={invoice.id}>
                    {/* ==========================
                        INVOICE
                        ========================== */}

                    <td className="px-6 py-4">
                      <Link
                        to={`/billing/${invoice.id}`}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        Invoice #
                        {invoice.id}
                      </Link>

                      <p className="text-xs text-gray-500">
                        {new Date(
                          invoice.invoiceDate,
                        ).toLocaleDateString()}
                      </p>
                    </td>

                    {/* ==========================
                        PATIENT
                        ========================== */}

                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          {patientName}
                        </p>

                        {invoice.patient
                          ?.patientNumber && (
                          <p className="text-xs text-gray-500">
                            {
                              invoice
                                .patient
                                .patientNumber
                            }
                          </p>
                        )}
                      </div>
                    </td>

                    {/* ==========================
                        TREATMENT PLAN
                        ========================== */}

                    <td className="px-6 py-4">
                      {invoice.treatmentPlan ? (
                        <Link
                          to={`/treatment-plans/${invoice.treatmentPlan.id}`}
                          className="font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          {
                            invoice
                              .treatmentPlan
                              .name
                          }

                          <p className="mt-0.5 text-xs text-gray-500">
                            Plan #
                            {
                              invoice
                                .treatmentPlan
                                .id
                            }
                          </p>
                        </Link>
                      ) : (
                        <span className="text-sm text-gray-400">
                          Not linked
                        </span>
                      )}
                    </td>

                    {/* ==========================
                        TOTAL
                        ========================== */}

                    <td className="px-6 py-4">
                      {total.toFixed(2)}
                    </td>

                    {/* ==========================
                        PAID
                        ========================== */}

                    <td className="px-6 py-4">
                      {paid.toFixed(2)}
                    </td>

                    {/* ==========================
                        REMAINING
                        ========================== */}

                    <td className="px-6 py-4 font-medium">
                      {remaining.toFixed(2)}
                    </td>

                    {/* ==========================
                        STATUS
                        ========================== */}

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[invoice.status]}`}
                      >
                        {invoice.status}
                      </span>
                    </td>

                    {/* ==========================
                        ACTIONS
                        ========================== */}

                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-3">
                        <Link
                          to={`/billing/${invoice.id}`}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                          View
                        </Link>

                        {canEdit && <Link
                          to={`/billing/${invoice.id}/edit`}
                          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          Edit
                        </Link>}
                      </div>
                    </td>
                  </tr>
                );
              },
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

