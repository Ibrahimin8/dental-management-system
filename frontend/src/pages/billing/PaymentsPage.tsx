import { Link } from "react-router-dom";

import {
  useGetPaymentsQuery,
} from "../../features/payments/paymentApi";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function PaymentsPage() {
  const {
    data: payments = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetPaymentsQuery();

  if (isLoading) {
    return (
      <div className="p-6">
        Loading payments...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {getApiErrorMessage(
            error,
            "Failed to load payments.",
          )}

          <button
            onClick={() =>
              refetch()
            }
            className="ml-4 underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <Link
          to="/billing"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Billing
        </Link>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          All Payments
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Every payment recorded across
          all invoices. Payments can't
          be edited or deleted once
          recorded.
        </p>
      </div>

      {payments.length === 0 ? (
        <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
          No payments recorded yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Date
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Invoice
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Patient
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Amount
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Method
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                    Reference
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {payments.map(
                  (payment) => {
                    const patientName =
                      payment
                        .invoice
                        ?.patient
                        ?.user
                        ? `${payment.invoice.patient.user.firstName} ${payment.invoice.patient.user.lastName}`
                        : payment
                              .invoice
                              ?.patientId
                          ? `Patient #${payment.invoice.patientId}`
                          : "—";

                    return (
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

                        <td className="px-6 py-4">
                          <Link
                            to={`/billing/${payment.invoiceId}`}
                            className="text-blue-600 hover:underline"
                          >
                            Invoice #
                            {
                              payment.invoiceId
                            }
                          </Link>
                        </td>

                        <td className="px-6 py-4">
                          {
                            patientName
                          }
                        </td>

                        <td className="px-6 py-4 font-medium">
                          {Number(
                            payment.amount,
                          ).toFixed(
                            2,
                          )}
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
                    );
                  },
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
