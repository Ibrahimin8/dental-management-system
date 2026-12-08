import {
  FormEvent,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useCreateTreatmentMutation,
} from "../../features/treatments/treatmentApi";

import type {
  TreatmentStatus,
} from "../../features/treatments/treatmentTypes";

import {
  useGetDentistsQuery,
} from "../../features/dentists/dentistApi";

import {
  useGetTreatmentPlansQuery,
} from "../../features/treatment-plans/treatmentPlanApi";

import type {
  TreatmentPlan,
} from "../../features/treatment-plans/treatmentPlanTypes";

import {
  calculateTreatmentPlanBudget,
  canAddTreatmentToPlan,
} from "../../features/treatment-plans/treatmentPlanBudget";

import TreatmentBudgetWarning from "../../features/treatments/TreatmentBudgetWarning";

import dentalRecordApi from "../../features/dental-records/dentalRecordApi";

import type {
  DentalRecord,
} from "../../features/dental-records/dentalRecordTypes";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function TreatmentCreatePage() {
  const navigate = useNavigate();

  const [
    createTreatment,
    {
      isLoading: isCreating,
    },
  ] =
    useCreateTreatmentMutation();

  const {
    data: dentists = [],
    isLoading: dentistsLoading,
  } =
    useGetDentistsQuery();

  const {
    data: treatmentPlans = [],
    isLoading: plansLoading,
  } =
    useGetTreatmentPlansQuery();

  const [
    dentalRecords,
    setDentalRecords,
  ] = useState<DentalRecord[]>([]);

  const [
    recordsLoading,
    setRecordsLoading,
  ] = useState(false);

  const [dentistId, setDentistId] =
    useState("");

  const [
    dentalRecordId,
    setDentalRecordId,
  ] = useState("");

  const [
    treatmentPlanId,
    setTreatmentPlanId,
  ] = useState("");

  const [name, setName] =
    useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [cost, setCost] =
    useState("");

  const [status, setStatus] =
    useState<TreatmentStatus>(
      "PLANNED",
    );

  const [
    performedAt,
    setPerformedAt,
  ] = useState("");

  const [error, setError] =
    useState("");

  const handleDentistChange =
    async (value: string) => {
      setDentistId(value);

      setDentalRecordId("");

      if (!value) {
        setDentalRecords([]);
        return;
      }

      try {
        setRecordsLoading(true);
        setError("");

        const records =
          await dentalRecordApi.getByDentist(
            Number(value),
          );

        setDentalRecords(records);
      } catch (err) {
        setError(
          getApiErrorMessage(
            err,
            "Failed to load dental records.",
          ),
        );
      } finally {
        setRecordsLoading(false);
      }
    };

  const selectedPlan =
    useMemo<TreatmentPlan | null>(() => {
      if (!treatmentPlanId) {
        return null;
      }

      return (
        treatmentPlans.find(
          (plan) =>
            plan.id ===
            Number(treatmentPlanId),
        ) ?? null
      );
    }, [
      treatmentPlanId,
      treatmentPlans,
    ]);

  const treatmentCost =
    Number(cost) || 0;

  const budget = selectedPlan
    ? calculateTreatmentPlanBudget(
        selectedPlan,
      )
    : null;

  const budgetIsValid =
    selectedPlan
      ? canAddTreatmentToPlan(
          selectedPlan,
          treatmentCost,
        )
      : true;

  const handleSubmit = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    setError("");

    if (!dentistId) {
      setError(
        "Please select a dentist.",
      );
      return;
    }

    if (!name.trim()) {
      setError(
        "Please enter a treatment name.",
      );
      return;
    }

    if (
      !Number.isFinite(treatmentCost) ||
      treatmentCost < 0
    ) {
      setError(
        "Please enter a valid treatment cost.",
      );
      return;
    }

    if (
      selectedPlan &&
      !budgetIsValid
    ) {
      setError(
        "The treatment cost exceeds the remaining treatment plan budget.",
      );
      return;
    }

    try {
      const result =
        await createTreatment({
          dentistId:
            Number(dentistId),

          ...(dentalRecordId
            ? {
                dentalRecordId:
                  Number(
                    dentalRecordId,
                  ),
              }
            : {}),

          ...(treatmentPlanId
            ? {
                treatmentPlanId:
                  Number(
                    treatmentPlanId,
                  ),
              }
            : {}),

          name: name.trim(),

          description:
            description.trim() ||
            undefined,

          cost: treatmentCost,

          status,

          ...(performedAt
            ? {
                performedAt,
              }
            : {}),
        }).unwrap();

      navigate(
        `/treatments/${result.id}`,
      );
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Failed to create treatment.",
        ),
      );
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <Link
          to="/treatments"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Treatments
        </Link>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          Create Treatment
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Add a treatment to a patient and,
          optionally, a treatment plan.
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
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Dentist
          </label>

          <select
            value={dentistId}
            onChange={(event) =>
              handleDentistChange(
                event.target.value,
              )
            }
            disabled={dentistsLoading}
            className="w-full rounded-lg border px-3 py-2"
            required
          >
            <option value="">
              {dentistsLoading
                ? "Loading dentists..."
                : "Select dentist"}
            </option>

            {dentists.map(
              (dentist) => {
                const user =
                  dentist.user;

                const name = user
                  ? `${user.firstName} ${user.lastName}`
                  : `Dentist #${dentist.id}`;

                return (
                  <option
                    key={dentist.id}
                    value={dentist.id}
                  >
                    {name}
                  </option>
                );
              },
            )}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Dental Record
          </label>

          <select
            value={dentalRecordId}
            onChange={(event) =>
              setDentalRecordId(
                event.target.value,
              )
            }
            disabled={
              !dentistId ||
              recordsLoading
            }
            className="w-full rounded-lg border px-3 py-2"
          >
            <option value="">
              {!dentistId
                ? "Select dentist first"
                : recordsLoading
                  ? "Loading records..."
                  : "Select dental record"}
            </option>

            {dentalRecords.map(
              (record) => (
                <option
                  key={record.id}
                  value={record.id}
                >
                  Record #{record.id}
                  {record.toothNumber
                    ? ` — Tooth ${record.toothNumber}`
                    : ""}
                </option>
              ),
            )}
          </select>

          <p className="mt-1 text-xs text-gray-500">
            Optional.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Treatment Plan
          </label>

          <select
            value={treatmentPlanId}
            onChange={(event) =>
              setTreatmentPlanId(
                event.target.value,
              )
            }
            disabled={plansLoading}
            className="w-full rounded-lg border px-3 py-2"
          >
            <option value="">
              {plansLoading
                ? "Loading treatment plans..."
                : "No treatment plan"}
            </option>

            {treatmentPlans
              .filter(
                (plan) =>
                  plan.status ===
                  "ACTIVE",
              )
              .map((plan) => (
                <option
                  key={plan.id}
                  value={plan.id}
                >
                  {plan.name} — Budget{" "}
                  {Number(
                    plan.totalCost,
                  ).toFixed(2)}
                </option>
              ))}
          </select>

          <p className="mt-1 text-xs text-gray-500">
            Optional. If selected, the
            treatment cost must fit within
            the remaining plan budget.
          </p>
        </div>

        {selectedPlan &&
          budget && (
            <TreatmentBudgetWarning
              remainingBudget={
                budget.remainingAmount
              }
              treatmentCost={
                treatmentCost
              }
            />
          )}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Treatment Name
          </label>

          <input
            type="text"
            value={name}
            onChange={(event) =>
              setName(
                event.target.value,
              )
            }
            placeholder="e.g. Dental Filling"
            className="w-full rounded-lg border px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Description
          </label>

          <textarea
            value={description}
            onChange={(event) =>
              setDescription(
                event.target.value,
              )
            }
            rows={4}
            placeholder="Treatment description..."
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Cost
          </label>

          <input
            type="number"
            min="0"
            step="0.01"
            value={cost}
            onChange={(event) =>
              setCost(
                event.target.value,
              )
            }
            placeholder="0.00"
            className="w-full rounded-lg border px-3 py-2"
            required
          />

          {selectedPlan &&
            budget && (
              <div className="mt-2 text-sm text-gray-500">
                Available budget:{" "}
                <strong>
                  {budget.remainingAmount.toFixed(
                    2,
                  )}
                </strong>
              </div>
            )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Status
          </label>

          <select
            value={status}
            onChange={(event) =>
              setStatus(
                event.target
                  .value as TreatmentStatus,
              )
            }
            className="w-full rounded-lg border px-3 py-2"
          >
            <option value="PLANNED">
              PLANNED
            </option>

            <option value="IN_PROGRESS">
              IN_PROGRESS
            </option>

            <option value="COMPLETED">
              COMPLETED
            </option>

            <option value="CANCELLED">
              CANCELLED
            </option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Performed At
          </label>

          <input
            type="datetime-local"
            value={performedAt}
            onChange={(event) =>
              setPerformedAt(
                event.target.value,
              )
            }
            className="w-full rounded-lg border px-3 py-2"
          />

          <p className="mt-1 text-xs text-gray-500">
            Optional.
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t pt-6">
          <Link
            to="/treatments"
            className="rounded-lg border px-5 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              isCreating ||
              (!!selectedPlan &&
                !budgetIsValid)
            }
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCreating
              ? "Creating..."
              : "Create Treatment"}
          </button>
        </div>
      </form>
    </div>
  );
}