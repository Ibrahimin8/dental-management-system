import {
  FormEvent,
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useGetInvoiceQuery,
  useUpdateInvoiceMutation,
} from "../../features/invoices/invoiceApi";

import type {
  UpdateInvoicePayload,
} from "../../features/invoices/invoiceTypes";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function InvoiceEditPage() {
  const { id } = useParams();

  const invoiceId = Number(id);

  const navigate = useNavigate();

  const {
    data: invoice,
    isLoading: invoiceLoading,
    isError,
    error: invoiceError,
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

  const [
    updateInvoice,
    {
      isLoading: isUpdating,
    },
  ] = useUpdateInvoiceMutation();

  const [
    totalAmount,
    setTotalAmount,
  ] = useState("");

  const [notes, setNotes] =
    useState("");

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (!invoice) {
      return;
    }

    setTotalAmount(
      String(invoice.totalAmount),
    );

    setNotes(
      invoice.notes || "",
    );
  }, [invoice]);

  const paidAmount = invoice
    ? Number(invoice.paidAmount)
    : 0;

  const hasPayments = paidAmount > 0 || (invoice?.payments?.length ?? 0) > 0;
  const hasItems = (invoice?.items?.length ?? 0) > 0;
  const financialLocked = hasPayments || hasItems || invoice?.status === "CANCELLED" || invoice?.status === "PAID";

  const newTotal =
    Number(totalAmount) || 0;

  const handleSubmit = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    if (!invoice) {
      return;
    }

    setError("");

    if (
      !financialLocked &&
      !Number.isFinite(
        newTotal,
      ) ||
      newTotal <= 0
    ) {
      setError(
        "Please enter a valid total amount.",
      );
      return;
    }

    if (!financialLocked && newTotal < paidAmount) {
      setError(
        `Total cannot be less than the amount already paid (${paidAmount.toFixed(2)}). Adjust payments first if this invoice was overcharged.`,
      );
      return;
    }

    const payload: UpdateInvoicePayload =
      {
        ...(financialLocked ? {} : { totalAmount: newTotal }),

        notes: notes.trim(),
      };

    try {
      await updateInvoice({
        id: invoice.id,
        body: payload,
        patientId:
          invoice.patientId,
        previousTreatmentPlanId: invoice.treatmentPlanId,
      }).unwrap();

      navigate(
        `/billing/${invoice.id}`,
      );
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Failed to update invoice.",
        ),
      );
    }
  };

  if (invoiceLoading) {
    return (
      <div className="p-6">
        Loading invoice...
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="p-6">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {getApiErrorMessage(
            invoiceError,
            "Invoice not found.",
          )}
        </div>

        <Link
          to="/billing"
          className="mt-4 inline-block text-sm text-blue-600 hover:underline"
        >
          ← Back to Billing
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <div>
        <Link
          to={`/billing/${invoice.id}`}
          className="text-sm text-blue-600 hover:underline"
        >
          ← Invoice
        </Link>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          Edit Invoice
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Invoice notes can be edited. The total is locked after payment,
          cancellation, or when the invoice has line items.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border bg-white p-6 shadow-sm"
      >
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="totalAmount"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Total Amount
          </label>

          <input
            id="totalAmount"
            type="number"
            min={paidAmount}
            step="0.01"
            value={totalAmount}
            onChange={(event) =>
              setTotalAmount(
                event.target.value,
              )
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
            required
            disabled={financialLocked}
          />

          <p className="mt-1 text-xs text-gray-500">
            {financialLocked ? "Total locked — payments, line items, or invoice status prevent financial edits." : "Already paid:"}{" "}
            <strong>
              {paidAmount.toFixed(
                2,
              )}
            </strong>{" "}
            — the total can't drop
            below this.
          </p>
        </div>

        <div>
          <label
            htmlFor="notes"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Notes
          </label>

          <textarea
            id="notes"
            value={notes}
            onChange={(event) =>
              setNotes(
                event.target.value,
              )
            }
            rows={4}
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div className="flex justify-end gap-3 border-t pt-6">
          <Link
            to={`/billing/${invoice.id}`}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isUpdating}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating
              ? "Saving..."
              : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
