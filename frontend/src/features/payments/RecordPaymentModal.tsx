import {
  FormEvent,
  useState,
} from "react";

import {
  useCreatePaymentMutation,
} from "./paymentApi";

import type {
  PaymentMethod,
} from "./paymentTypes";

import type {
  Invoice,
} from "../invoices/invoiceTypes";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

interface RecordPaymentModalProps {
  invoice: Invoice | null;

  onClose: () => void;

  onRecorded: () => void;
}

const PAYMENT_METHODS: PaymentMethod[] =
  [
    "CASH",
    "CARD",
    "BANK_TRANSFER",
    "MOBILE_MONEY",
    "OTHER",
  ];

export default function RecordPaymentModal({
  invoice,
  onClose,
  onRecorded,
}: RecordPaymentModalProps) {
  const [
    createPayment,
    {
      isLoading: isRecording,
    },
  ] = useCreatePaymentMutation();

  const [amount, setAmount] =
    useState("");

  const [method, setMethod] =
    useState<PaymentMethod>(
      "CASH",
    );

  const [
    reference,
    setReference,
  ] = useState("");

  const [notes, setNotes] =
    useState("");

  const [error, setError] =
    useState("");

  if (!invoice) {
    return null;
  }

  const totalAmount = Number(
    invoice.totalAmount,
  );

  const paidAmount = Number(
    invoice.paidAmount,
  );

  const remainingAmount =
    Math.max(
      totalAmount - paidAmount,
      0,
    );

  const parsedAmount =
    Number(amount) || 0;

  const amountIsValid =
    parsedAmount > 0 &&
    parsedAmount <=
      remainingAmount;

  const handleSubmit = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    setError("");

    if (!amountIsValid) {
      setError(
        remainingAmount <= 0
          ? "This invoice is already fully paid."
          : `Please enter an amount between 0.01 and ${remainingAmount.toFixed(2)}.`,
      );
      return;
    }

    try {
      await createPayment({
        invoiceId: invoice.id,

        amount: parsedAmount,

        method,

        ...(reference.trim()
          ? {
              reference:
                reference.trim(),
            }
          : {}),

        ...(notes.trim()
          ? {
              notes: notes.trim(),
            }
          : {}),
      }).unwrap();

      setAmount("");
      setReference("");
      setNotes("");

      onRecorded();
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Failed to record payment.",
        ),
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-semibold text-gray-900">
          Record Payment
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Invoice #{invoice.id}
        </p>

        <div className="mt-4 rounded-lg bg-gray-50 p-3 text-sm">
          <div className="flex justify-between">
            <span>Total</span>

            <strong>
              {totalAmount.toFixed(
                2,
              )}
            </strong>
          </div>

          <div className="mt-1 flex justify-between">
            <span>
              Already paid
            </span>

            <strong>
              {paidAmount.toFixed(
                2,
              )}
            </strong>
          </div>

          <div className="mt-1 flex justify-between border-t pt-1">
            <span>
              Remaining
            </span>

            <strong className="text-blue-600">
              {remainingAmount.toFixed(
                2,
              )}
            </strong>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-4 space-y-4"
        >
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Amount
            </label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              max={
                remainingAmount
              }
              value={amount}
              onChange={(
                event,
              ) =>
                setAmount(
                  event.target
                    .value,
                )
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
              required
              disabled={
                remainingAmount <=
                0
              }
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Method
            </label>

            <select
              value={method}
              onChange={(
                event,
              ) =>
                setMethod(
                  event.target
                    .value as PaymentMethod,
                )
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            >
              {PAYMENT_METHODS.map(
                (
                  paymentMethod,
                ) => (
                  <option
                    key={
                      paymentMethod
                    }
                    value={
                      paymentMethod
                    }
                  >
                    {
                      paymentMethod
                    }
                  </option>
                ),
              )}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Reference
            </label>

            <input
              type="text"
              value={reference}
              onChange={(
                event,
              ) =>
                setReference(
                  event.target
                    .value,
                )
              }
              placeholder="e.g. REC-0002"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Notes
            </label>

            <textarea
              value={notes}
              onChange={(
                event,
              ) =>
                setNotes(
                  event.target
                    .value,
                )
              }
              rows={2}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={
                isRecording
              }
              className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                isRecording ||
                remainingAmount <=
                  0
              }
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isRecording
                ? "Recording..."
                : "Record Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
