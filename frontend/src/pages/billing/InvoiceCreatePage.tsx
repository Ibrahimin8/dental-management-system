import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useGetTreatmentPlansByPatientQuery,
  useGetTreatmentPlanBudgetQuery,
} from "../../features/treatment-plans/treatmentPlanApi";

import patientApi from "../../features/patients/patientApi";

import type {
  Patient,
} from "../../features/patients/patientTypes";

import {
  useCreateInvoiceMutation,
} from "../../features/invoices/invoiceApi";

import type {
  CreateInvoiceItemPayload,
  CreateInvoicePayload,
} from "../../features/invoices/invoiceTypes";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

interface DraftItem {
  key: string;

  description: string;

  quantity: string;

  unitPrice: string;
}

function makeDraftItem(): DraftItem {
  return {
    key:
      typeof crypto !== "undefined" &&
      "randomUUID" in crypto
        ? crypto.randomUUID()
        : String(Date.now()) +
          Math.random(),

    description: "",

    quantity: "1",

    unitPrice: "",
  };
}

export default function InvoiceCreatePage() {
  const navigate = useNavigate();

  const [
    createInvoice,
    {
      isLoading: isCreating,
    },
  ] = useCreateInvoiceMutation();

  const [
    patients,
    setPatients,
  ] = useState<Patient[]>([]);

  const [
    patientsLoading,
    setPatientsLoading,
  ] = useState(true);

  const [
    patientId,
    setPatientId,
  ] = useState("");

  const [treatmentPlanId, setTreatmentPlanId] = useState("");

  const selectedPatientId = Number(patientId);
  const {
    data: patientPlans = [],
    isFetching: plansLoading,
    isError: plansError,
  } = useGetTreatmentPlansByPatientQuery(selectedPatientId, {
    skip: !Number.isInteger(selectedPatientId) || selectedPatientId <= 0,
  });

  const selectedPlanId = Number(treatmentPlanId);
  const {
    data: billingBudget,
    isFetching: budgetLoading,
    isError: budgetError,
    refetch: refetchBudget,
  } = useGetTreatmentPlanBudgetQuery(selectedPlanId, {
    skip: !Number.isInteger(selectedPlanId) || selectedPlanId <= 0,
  });

  const [
    items,
    setItems,
  ] = useState<DraftItem[]>([
    makeDraftItem(),
  ]);

  /*
   * Manual total is only used when there
   * are no line items -- e.g. a lump-sum
   * invoice with no itemized breakdown.
   */
  const [
    manualTotal,
    setManualTotal,
  ] = useState("");

  const [
    invoiceDate,
    setInvoiceDate,
  ] = useState("");

  const [notes, setNotes] =
    useState("");

  const [error, setError] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    const loadPatients =
      async () => {
        try {
          setPatientsLoading(true);
          setError("");

          const result =
            await patientApi.getAll();

          if (!cancelled) {
            setPatients(result);
          }
        } catch (err) {
          if (!cancelled) {
            setError(
              getApiErrorMessage(
                err,
                "Failed to load patients.",
              ),
            );
          }
        } finally {
          if (!cancelled) {
            setPatientsLoading(false);
          }
        }
      };

    loadPatients();

    return () => {
      cancelled = true;
    };
  }, []);

  const getPatientName = (
    patient: Patient,
  ) => {
    if (patient.user) {
      return `${patient.user.firstName} ${patient.user.lastName}`;
    }

    return `Patient #${patient.id}`;
  };

  const validItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.description.trim() &&
          Number(item.unitPrice) > 0,
      ),
    [items],
  );

  const itemsTotal = useMemo(
    () =>
      validItems.reduce(
        (sum, item) =>
          sum +
          (Number(item.unitPrice) ||
            0) *
            (Number(
              item.quantity,
            ) || 1),
        0,
      ),
    [validItems],
  );

  const hasItems =
    validItems.length > 0;

  const totalAmount = hasItems
    ? itemsTotal
    : Number(manualTotal) || 0;

  const updateItem = (
    key: string,
    field: keyof Omit<
      DraftItem,
      "key"
    >,
    value: string,
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.key === key
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );
  };

  const addItemRow = () => {
    setItems((current) => [
      ...current,
      makeDraftItem(),
    ]);
  };

  const removeItemRow = (
    key: string,
  ) => {
    setItems((current) =>
      current.filter(
        (item) => item.key !== key,
      ),
    );
  };

  const remainingBudget = billingBudget
    ? Number(billingBudget.remainingAmount)
    : null;

  const isBudgetExceeded = Boolean(
    treatmentPlanId &&
    remainingBudget !== null &&
    Number.isFinite(remainingBudget) &&
    Math.round(totalAmount * 100) > Math.round(remainingBudget * 100),
  );

  const handleSubmit = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    setError("");

    if (!patientId) {
      setError(
        "Please select a patient.",
      );
      return;
    }

    if (
      !Number.isFinite(
        totalAmount,
      ) ||
      totalAmount <= 0
    ) {
      setError(
        hasItems
          ? "Add at least one line item with a valid price."
          : "Please enter a valid total amount, or add line items instead.",
      );
      return;
    }

    if (treatmentPlanId) {
      if (plansLoading || plansError || !patientPlans.some(
        (plan) => plan.id === selectedPlanId && plan.status === "ACTIVE",
      )) {
        setError("Select a valid active treatment plan belonging to this patient.");
        return;
      }
      if (budgetLoading || budgetError || !billingBudget) {
        setError("Unable to verify the billing budget. Please try again.");
        return;
      }
      if (!billingBudget.canInvoice || !Number.isFinite(remainingBudget) ||
          remainingBudget === null || remainingBudget <= 0 || isBudgetExceeded) {
        setError("Invoice amount exceeds the remaining plan budget, or invoicing is unavailable.");
        return;
      }
      try {
        const latest = await refetchBudget().unwrap();
        const latestRemaining = Number(latest.remainingAmount);
        if (!latest.canInvoice || !Number.isFinite(latestRemaining) ||
            Math.round(totalAmount * 100) > Math.round(latestRemaining * 100)) {
          setError("The treatment plan billing budget has changed. Review the available amount.");
          return;
        }
      } catch {
        setError("Could not refresh the treatment plan billing budget.");
        return;
      }
    }

    if (items.some((item) =>
      item.description.trim() !== "" || item.unitPrice.trim() !== "" ||
      item.quantity.trim() !== "1"
    ) && items.some((item) =>
      !item.description.trim() || !Number.isFinite(Number(item.unitPrice)) ||
      Number(item.unitPrice) <= 0 || !Number.isInteger(Number(item.quantity)) ||
      Number(item.quantity) < 1
    )) {
      setError("Complete or remove every line item before creating an invoice.");
      return;
    }

    const payloadItems:
      | CreateInvoiceItemPayload[]
      | undefined = hasItems
      ? validItems.map(
          (item) => ({
            description:
              item.description.trim(),

            quantity:
              Number(
                item.quantity,
              ) || 1,

            unitPrice:
              Number(
                item.unitPrice,
              ) || 0,
          }),
        )
      : undefined;

    const payload: CreateInvoicePayload =
      {
        patientId:
          Number(patientId),

        totalAmount,

        ...(treatmentPlanId ? { treatmentPlanId: selectedPlanId } : {}),

        ...(notes.trim()
          ? {
              notes:
                notes.trim(),
            }
          : {}),

        ...(invoiceDate
          ? {
              invoiceDate: new Date(
                invoiceDate,
              ).toISOString(),
            }
          : {}),

        ...(payloadItems
          ? {
              items:
                payloadItems,
            }
          : {}),
      };

    try {
      const result =
        await createInvoice(
          payload,
        ).unwrap();

      navigate(
        `/billing/${result.id}`,
      );
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Failed to create invoice.",
        ),
      );
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <Link
          to="/billing"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Billing
        </Link>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          Create Invoice
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          New invoices start unpaid.
          Record payments separately
          once the invoice exists.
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
            htmlFor="patient"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Patient
          </label>

          <select
            id="patient"
            value={patientId}
            onChange={(event) => {
              setPatientId(event.target.value);
              setTreatmentPlanId("");
            }}
            disabled={
              patientsLoading ||
              (Boolean(treatmentPlanId) && (
                plansLoading || plansError || budgetLoading || budgetError ||
                !billingBudget?.canInvoice || isBudgetExceeded
              ))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
            required
          >
            <option value="">
              {patientsLoading
                ? "Loading patients..."
                : "Select patient"}
            </option>

            {patients.map(
              (patient) => (
                <option
                  key={patient.id}
                  value={patient.id}
                >
                  {getPatientName(
                    patient,
                  )}
                  {patient.patientNumber
                    ? ` (${patient.patientNumber})`
                    : ""}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="treatmentPlan" className="block text-sm font-medium text-gray-700">
            Treatment Plan (optional)
          </label>
          <select
            id="treatmentPlan"
            value={treatmentPlanId}
            onChange={(event) => setTreatmentPlanId(event.target.value)}
            disabled={!patientId || plansLoading || plansError}
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="">Invoice without treatment plan</option>
            {patientPlans.filter((plan) => plan.status === "ACTIVE").map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name} (Plan #{plan.id})
              </option>
            ))}
          </select>
          {plansLoading && patientId && <p className="text-sm text-gray-500">Loading treatment plans...</p>}
          {plansError && <p className="text-sm text-red-700">Could not load patient treatment plans.</p>}
          {treatmentPlanId && (
            <div className="rounded-lg border p-4 text-sm space-y-2" aria-live="polite">
              {budgetLoading && <p>Checking billing budget...</p>}
              {budgetError && <p className="text-red-700">Unable to load billing budget. Invoice submission is disabled.</p>}
              {billingBudget && !budgetLoading && (
                <>
                  <p>Plan total: <strong>{Number(billingBudget.totalCost).toFixed(2)} ETB</strong></p>
                  <p>Already invoiced: <strong>{Number(billingBudget.invoicedAmount).toFixed(2)} ETB</strong></p>
                  <p>Available to invoice: <strong>{Number(billingBudget.remainingAmount).toFixed(2)} ETB</strong></p>
                  {!billingBudget.canInvoice && <p className="text-red-700">This plan is not available for further invoicing.</p>}
                  {isBudgetExceeded && <p className="text-red-700">Invoice total exceeds the available billing budget.</p>}
                </>
              )}
            </div>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              Line Items
            </label>

            <button
              type="button"
              onClick={addItemRow}
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              + Add item
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex flex-wrap items-start gap-2 rounded-lg border border-gray-200 p-3"
              >
                <input
                  type="text"
                  value={
                    item.description
                  }
                  onChange={(
                    event,
                  ) =>
                    updateItem(
                      item.key,
                      "description",
                      event.target
                        .value,
                    )
                  }
                  placeholder="Description"
                  className="min-w-[10rem] flex-1 rounded-lg border border-gray-300 px-3 py-2"
                />

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={
                    item.quantity
                  }
                  onChange={(
                    event,
                  ) =>
                    updateItem(
                      item.key,
                      "quantity",
                      event.target
                        .value,
                    )
                  }
                  placeholder="Qty"
                  className="w-20 rounded-lg border border-gray-300 px-3 py-2"
                />

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={
                    item.unitPrice
                  }
                  onChange={(
                    event,
                  ) =>
                    updateItem(
                      item.key,
                      "unitPrice",
                      event.target
                        .value,
                    )
                  }
                  placeholder="Unit price"
                  className="w-32 rounded-lg border border-gray-300 px-3 py-2"
                />

                <button
                  type="button"
                  onClick={() =>
                    removeItemRow(
                      item.key,
                    )
                  }
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <p className="mt-2 text-xs text-gray-500">
            Leave all line items empty
            to enter a lump-sum total
            instead.
          </p>
        </div>

        {!hasItems && (
          <div>
            <label
              htmlFor="manualTotal"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Total Amount
            </label>

            <input
              id="manualTotal"
              type="number"
              min="0"
              step="0.01"
              value={manualTotal}
              onChange={(
                event,
              ) =>
                setManualTotal(
                  event.target
                    .value,
                )
              }
              placeholder="0.00"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="invoiceDate"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Invoice Date
          </label>

          <input
            id="invoiceDate"
            type="date"
            value={invoiceDate}
            onChange={(event) =>
              setInvoiceDate(
                event.target.value,
              )
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />

          <p className="mt-1 text-xs text-gray-500">
            Optional. Defaults to
            today.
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
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <div className="flex justify-between text-sm font-medium text-blue-900">
            <span>
              Total Amount
            </span>

            <strong>
              {totalAmount.toFixed(
                2,
              )}
            </strong>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t pt-6">
          <Link
            to="/billing"
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              isCreating ||
              patientsLoading ||
              (Boolean(treatmentPlanId) && (
                plansLoading || plansError || budgetLoading || budgetError ||
                !billingBudget?.canInvoice || isBudgetExceeded
              ))
            }
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCreating
              ? "Creating..."
              : "Create Invoice"}
          </button>
        </div>
      </form>
    </div>
  );
}
