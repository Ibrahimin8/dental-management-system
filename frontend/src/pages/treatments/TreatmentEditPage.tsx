import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useGetTreatmentQuery,
  useUpdateTreatmentMutation,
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

import {
  calculateTreatmentPlanBudget,
  canUpdateTreatmentCost,
} from "../../features/treatment-plans/treatmentPlanBudget";

import TreatmentBudgetWarning from "../../features/treatments/TreatmentBudgetWarning";

import dentalRecordApi from "../../features/dental-records/dentalRecordApi";

import type {
  DentalRecord,
} from "../../features/dental-records/dentalRecordTypes";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function TreatmentEditPage() {
  const { id } = useParams();

  const treatmentId =
    Number(id);

  const navigate = useNavigate();

  const {
    data: treatment,
    isLoading: treatmentLoading,
    isError,
    error,
  } =
    useGetTreatmentQuery(
      treatmentId,
      {
        skip:
          !Number.isInteger(
            treatmentId,
          ) ||
          treatmentId <= 0,
      },
    );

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
    updateTreatment,
    {
      isLoading: isUpdating,
    },
  ] =
    useUpdateTreatmentMutation();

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

  const [errorMessage, setErrorMessage] =
    useState("");

  useEffect(() => {
    if (!treatment) {
      return;
    }

    setDentistId(
      String(treatment.dentistId),
    );

    setDentalRecordId(
      treatment.dentalRecordId
        ? String(
            treatment.dentalRecordId,
          )
        : "",
    );

    setTreatmentPlanId(
      treatment.treatmentPlanId
        ? String(
            treatment.treatmentPlanId,
          )
        : "",
    );

    setName(treatment.name);

    setDescription(
      treatment.description || "",
    );

    setCost(
      String(treatment.cost),
    );

    setStatus(
      treatment.status,
    );

    if (treatment.performedAt) {
      setPerformedAt(
        treatment.performedAt.slice(
          0,
          16,
        ),
      );
    }
  }, [treatment]);

  useEffect(() => {
    if (!dentistId) {
      setDentalRecords([]);
      return;
    }

    let cancelled = false;

    const loadRecords =
      async () => {
        try {
          setRecordsLoading(true);

          const records =
            await dentalRecordApi.getByDentist(
              Number(dentistId),
            );

          if (!cancelled) {
            setDentalRecords(
              records,
            );
          }
        } catch {
          if (!cancelled) {
            setDentalRecords([]);
          }
        } finally {
          if (!cancelled) {
            setRecordsLoading(false);
          }
        }
      };

    loadRecords();

    return () => {
      cancelled = true;
    };
  }, [dentistId]);

  const selectedPlan =
    useMemo(() => {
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

  const newCost =
    Number(cost) || 0;

  const currentCost =
    Number(
      treatment?.cost ?? 0,
    );

  const budget = selectedPlan
    ? calculateTreatmentPlanBudget(
        selectedPlan,
      )
    : null;

  const budgetIsValid =
    selectedPlan
      ? canUpdateTreatmentCost(
          selectedPlan,
          currentCost,
          newCost,
        )
      : true;

  const handleSubmit = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    if (!treatment) {
      return;
    }

    setErrorMessage("");

    if (!dentistId) {
      setErrorMessage(
        "Please select a dentist.",
      );
      return;
    }

    if (!name.trim()) {
      setErrorMessage(
        "Please enter a treatment name.",
      );
      return;
    }

    if (
      !Number.isFinite(newCost) ||
      newCost < 0
    ) {
      setErrorMessage(
        "Please enter a valid treatment cost.",
      );
      return;
    }

    if (
      selectedPlan &&
      !budgetIsValid
    ) {
      setErrorMessage(
        "The new treatment cost exceeds the available treatment plan budget.",
      );
      return;
    }

    try {
      await updateTreatment({
        id: treatment.id,

        body: {
          dentistId:
            Number(dentistId),

          dentalRecordId:
            dentalRecordId
              ? Number(
                  dentalRecordId,
                )
              : null,

          treatmentPlanId:
            treatmentPlanId
              ? Number(
                  treatmentPlanId,
                )
              : null,

          name: name.trim(),

          description:
            description.trim() ||
            undefined,

          cost: newCost,

          status,

          performedAt:
            performedAt
              ? new Date(
                  performedAt,
                ).toISOString()
              : null,
        },

        previousTreatmentPlanId:
          treatment.treatmentPlanId,
      }).unwrap();

      navigate(
        `/treatments/${treatment.id}`,
      );
    } catch (err) {
      setErrorMessage(
        getApiErrorMessage(
          err,
          "Failed to update treatment.",
        ),
      );
    }
  };

  if (treatmentLoading) {
    return (
      <div className="p-6">
        Loading treatment...
      </div>
    );
  }

  if (
    isError ||
    !treatment
  ) {
    return (
      <div className="p-6">
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {getApiErrorMessage(
            error,
            "Treatment not found.",
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <Link
          to={`/treatments/${treatment.id}`}
          className="text-sm text-blue-600 hover:underline"
        >
          ← Treatment
        </Link>

        <h1 className="mt-2 text-2xl font-bold">
          Edit Treatment
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border bg-white p-6 shadow-sm"
      >
        {errorMessage && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <div>
          <label className="mb-2 block text-sm font-medium">
            Dentist
          </label>

          <select
            value={dentistId}
            onChange={(event) =>
              setDentistId(
                event.target.value,
              )
            }
            disabled={dentistsLoading}
            className="w-full rounded-lg border px-3 py-2"
            required
          >
            <option value="">
              Select dentist
            </option>

            {dentists.map(
              (dentist) => {
                const user =
                  dentist.user;

                const dentistName =
                  user
                    ? `${user.firstName} ${user.lastName}`
                    : `Dentist #${dentist.id}`;

                return (
                  <option
                    key={dentist.id}
                    value={dentist.id}
                  >
                    {dentistName}
                  </option>
                );
              },
            )}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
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
                  : "No dental record"}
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
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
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
              No treatment plan
            </option>

            {treatmentPlans
              .filter(
                (plan) =>
                  plan.status ===
                    "ACTIVE" ||
                  plan.id ===
                    treatment.treatmentPlanId,
              )
              .map((plan) => (
                <option
                  key={plan.id}
                  value={plan.id}
                >
                  {plan.name} —{" "}
                  {Number(
                    plan.totalCost,
                  ).toFixed(2)}
                </option>
              ))}
          </select>
        </div>

        {selectedPlan &&
          budget && (
            <TreatmentBudgetWarning
              remainingBudget={
                budget.remainingAmount +
                currentCost
              }
              treatmentCost={newCost}
            />
          )}

        <div>
          <label className="mb-2 block text-sm font-medium">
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
            className="w-full rounded-lg border px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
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
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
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
            className="w-full rounded-lg border px-3 py-2"
            required
          />

          {selectedPlan &&
            budget && (
              <p className="mt-2 text-sm text-gray-500">
                Available after excluding
                current treatment:{" "}
                <strong>
                  {(
                    budget.remainingAmount +
                    currentCost
                  ).toFixed(2)}
                </strong>
              </p>
            )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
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
          <label className="mb-2 block text-sm font-medium">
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
        </div>

        <div className="flex justify-end gap-3 border-t pt-6">
          <Link
            to={`/treatments/${treatment.id}`}
            className="rounded-lg border px-5 py-2"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              isUpdating ||
              !budgetIsValid
            }
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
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