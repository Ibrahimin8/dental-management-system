import { useAppSelector } from "../../hooks/useAppSelector";
import { Link } from "react-router-dom";

import {
  useGetInvoicesQuery,
} from "../../features/invoices/invoiceApi";

import InvoiceTable from "../../features/invoices/InvoiceTable";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function InvoicesPage() {
  const role = useAppSelector((state) => state.auth.user?.role);
  const canCreate = role === "ADMIN" || role === "RECEPTIONIST";
  const {
    data: invoices = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetInvoicesQuery();

  if (isLoading) {
    return (
      <div className="p-6">
        Loading invoices...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {getApiErrorMessage(
            error,
            "Failed to load invoices.",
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Billing
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Patient invoices and
            payments.
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            to="/billing/payments"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            All Payments
          </Link>

          {canCreate && <Link
            to="/billing/new"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            + New Invoice
          </Link>}
        </div>
      </div>

      <InvoiceTable
        invoices={invoices}
      />
    </div>
  );
}
