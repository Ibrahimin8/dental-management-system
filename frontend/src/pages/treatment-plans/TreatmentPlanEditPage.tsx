import { FormEvent, useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useGetTreatmentPlanQuery,
  useUpdateTreatmentPlanMutation,
} from "../../features/treatment-plans/treatmentPlanApi";

import type {
  TreatmentPlanStatus,
  UpdateTreatmentPlanPayload,
} from "../../features/treatment-plans/treatmentPlanTypes";

const TREATMENT_PLAN_STATUSES: TreatmentPlanStatus[] = [
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
];

interface FormState {
  name: string;
  description: string;
  status: TreatmentPlanStatus;
  totalCost: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  description: "",
  status: "ACTIVE",
  totalCost: "",
};

function formatDateTime(value?: string | null): string {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}

function getPatientName(
  patient?: {
    user?: {
      firstName?: string | null;
      lastName?: string | null;
    } | null;
    patientNumber?: string | null;
  } | null
): string {
  if (!patient) {
    return "Not available";
  }

  const firstName = patient.user?.firstName ?? "";
  const lastName = patient.user?.lastName ?? "";

  const fullName =
    `${firstName} ${lastName}`.trim();

  return fullName || "Patient";
}

function getDentistName(
  dentist?: {
    user?: {
      firstName?: string | null;
      lastName?: string | null;
    } | null;
  } | null
): string {
  if (!dentist) {
    return "Not available";
  }

  const firstName = dentist.user?.firstName ?? "";
  const lastName = dentist.user?.lastName ?? "";

  const fullName =
    `${firstName} ${lastName}`.trim();

  return fullName || "Dentist";
}

function formatMoney(value?: string | number | null): string {
  if (value === null || value === undefined || value === "") {
    return "Not specified";
  }

  const amount = Number(value);
  if (!Number.isFinite(amount)) {
    return "Not specified";
  }

  return `${amount.toLocaleString()} ETB`;
}

function getStatusClass(
  status: TreatmentPlanStatus
): string {
  switch (status) {
    case "ACTIVE":
      return "bg-blue-100 text-blue-700";

    case "COMPLETED":
      return "bg-green-100 text-green-700";

    case "CANCELLED":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function TreatmentPlanEditPage() {
  const navigate = useNavigate();

  const { id } = useParams<{
    id: string;
  }>();

  const planId = Number(id);
  const validId =
    Number.isInteger(planId) && planId > 0;

  const {
    data: treatmentPlan,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetTreatmentPlanQuery(planId, {
    skip: !validId,
  });

  const [
    updateTreatmentPlan,
    {
      isLoading: isUpdating,
    },
  ] = useUpdateTreatmentPlanMutation();

  const [form, setForm] =
    useState<FormState>(EMPTY_FORM);

  const [formError, setFormError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  /*
   * ============================================================
   * LOAD EXISTING TREATMENT PLAN
   * ============================================================
   *
   * Appointment and patient are intentionally read-only.
   * They are not part of UpdateTreatmentPlanPayload.
   */

  useEffect(() => {
    if (!treatmentPlan) {
      return;
    }

    setForm({
      name: treatmentPlan.name ?? "",
      description:
        treatmentPlan.description ?? "",
      status:
        treatmentPlan.status ?? "ACTIVE",
      totalCost:
        treatmentPlan.totalCost !== null &&
        treatmentPlan.totalCost !== undefined
          ? String(treatmentPlan.totalCost)
          : "",
    });

    setFormError("");
    setSuccessMessage("");
  }, [treatmentPlan]);

  /*
   * ============================================================
   * FIELD UPDATE
   * ============================================================
   */

  const setField = <K extends keyof FormState>(
    field: K,
    value: FormState[K]
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  /*
   * ============================================================
   * SUBMIT
   * ============================================================
   */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    /*
     * Make sure a valid treatment plan was loaded.
     */
    if (!validId || !treatmentPlan) {
      setFormError(
        "Treatment plan could not be loaded."
      );
      return;
    }

    /*
     * Clean user input.
     */
    const name = form.name.trim();
    const description =
      form.description.trim();

    /*
     * Validate name.
     */
    if (!name) {
      setFormError(
        "Treatment plan name is required."
      );
      return;
    }

    /*
     * Validate total cost.
     *
     * Empty value means no new totalCost will be
     * sent in the update payload.
     */
    let totalCost: number | undefined;

    if (form.totalCost.trim()) {
      const parsedTotalCost = Number(
        form.totalCost
      );

      if (
        Number.isNaN(parsedTotalCost) ||
        parsedTotalCost < 0
      ) {
        setFormError(
          "Total cost must be a valid non-negative number."
        );
        return;
      }

      totalCost = parsedTotalCost;
    }

    /*
     * Build the update payload.
     *
     * IMPORTANT:
     * appointmentId and patientId are intentionally
     * NOT included because they are not editable.
     */
    const payload: UpdateTreatmentPlanPayload = {
      name,
      description:
        description || undefined,
      status: form.status,
      ...(totalCost !== undefined
        ? { totalCost }
        : {}),
    };

    try {
      await updateTreatmentPlan({
        id: planId,
        body: payload,
      }).unwrap();

      setSuccessMessage(
        "Treatment plan updated successfully."
      );

      /*
       * Refresh the treatment plan so that the page
       * displays the updated backend data.
       */
      await refetch();

      /*
       * Return to the details page.
       */
      window.setTimeout(() => {
        navigate(
          `/treatment-plans/${planId}`
        );
      }, 700);
    } catch (err) {
      if (
        err &&
        typeof err === "object" &&
        "data" in err
      ) {
        const apiError = err as {
          data?: {
            message?: string;
          };
        };

        if (apiError.data?.message) {
          setFormError(
            apiError.data.message
          );
          return;
        }
      }

      if (
        err instanceof Error &&
        err.message
      ) {
        setFormError(err.message);
        return;
      }

      setFormError(
        "Failed to update treatment plan."
      );
    }
  };

  /*
   * ============================================================
   * INVALID ID
   * ============================================================
   */

  if (!validId) {
    return (
      <div className="space-y-6">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <Link
              to="/treatment-plans"
              className="text-gray-500 transition-colors hover:text-gray-900"
            >
              Treatment Plans
            </Link>

            <span className="text-gray-400">
              /
            </span>

            <span className="text-gray-700">
              Edit
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Edit Treatment Plan
          </h1>
        </div>

        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p className="font-semibold">
            Invalid Treatment Plan
          </p>

          <p className="mt-1">
            The treatment plan ID is not valid.
          </p>
        </div>

        <Link
          to="/treatment-plans"
          className="inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
        >
          ← Back to Treatment Plans
        </Link>
      </div>
    );
  }

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="mb-2 h-4 w-48 animate-pulse rounded bg-gray-200" />

          <div className="h-8 w-72 animate-pulse rounded bg-gray-200" />

          <div className="mt-2 h-4 w-96 max-w-full animate-pulse rounded bg-gray-200" />
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="space-y-6 p-6">
            <div className="h-10 animate-pulse rounded bg-gray-100" />

            <div className="h-32 animate-pulse rounded bg-gray-100" />

            <div className="h-10 animate-pulse rounded bg-gray-100" />

            <div className="h-10 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * ERROR
   * ============================================================
   */

  if (isError || !treatmentPlan) {
    let errorMessage =
      "Unable to load the treatment plan.";

    if (
      error &&
      typeof error === "object" &&
      "data" in error
    ) {
      const apiError = error as {
        data?: {
          message?: string;
        };
      };

      if (apiError.data?.message) {
        errorMessage =
          apiError.data.message;
      }
    }

    return (
      <div className="space-y-6">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <Link
              to="/treatment-plans"
              className="text-gray-500 transition-colors hover:text-gray-900"
            >
              Treatment Plans
            </Link>

            <span className="text-gray-400">
              /
            </span>

            <span className="text-gray-700">
              Edit
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Edit Treatment Plan
          </h1>
        </div>

        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p className="font-semibold">
            Unable to Load Treatment Plan
          </p>

          <p className="mt-1">
            {errorMessage}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            Try Again
          </button>

          <Link
            to="/treatment-plans"
            className="inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            ← Back to Treatment Plans
          </Link>
        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * DERIVED DATA
   * ============================================================
   */

  const appointment =
    treatmentPlan.appointment;

  const patient =
    treatmentPlan.patient ??
    appointment?.patient;

  const dentist =
    appointment?.dentist;

  /*
   * ============================================================
   * PAGE
   * ============================================================
   */

  return (
    <div className="space-y-6">
      {/* ========================================================
          HEADER
          ======================================================== */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <Link
              to="/treatment-plans"
              className="text-gray-500 transition-colors hover:text-gray-900"
            >
              Treatment Plans
            </Link>

            <span className="text-gray-400">
              /
            </span>

            <Link
              to={`/treatment-plans/${planId}`}
              className="text-gray-500 transition-colors hover:text-gray-900"
            >
              #{planId}
            </Link>

            <span className="text-gray-400">
              /
            </span>

            <span className="text-gray-700">
              Edit
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Edit Treatment Plan
            </h1>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                treatmentPlan.status
              )}`}
            >
              {treatmentPlan.status}
            </span>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Update the treatment plan information
            without changing its source appointment
            or patient.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to={`/treatment-plans/${planId}`}
            className="inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            ← Back to Details
          </Link>
        </div>
      </div>

      {/* ========================================================
          SUCCESS MESSAGE
          ======================================================== */}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <p className="font-semibold">
            Update Successful
          </p>

          <p className="mt-1">
            {successMessage}
          </p>

          <p className="mt-1 text-xs">
            Redirecting to treatment plan details...
          </p>
        </div>
      )}

      {/* ========================================================
          ERROR MESSAGE
          ======================================================== */}

      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p className="font-semibold">
            Unable to Update Treatment Plan
          </p>

          <p className="mt-1">
            {formError}
          </p>
        </div>
      )}

      {/* ========================================================
          SOURCE APPOINTMENT
          ======================================================== */}

      <div className="overflow-hidden rounded-xl border border-blue-200 bg-blue-50 shadow-sm">
        <div className="border-b border-blue-200 px-6 py-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Source Appointment
              </h2>

              <p className="mt-1 text-sm text-gray-600">
                The treatment plan remains linked to
                this appointment.
              </p>
            </div>

            <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-700">
              Appointment #
              {treatmentPlan.appointmentId}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Appointment ID */}

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Appointment ID
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-900">
              #{treatmentPlan.appointmentId}
            </p>
          </div>

          {/* Patient */}

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Patient
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-900">
              {getPatientName(patient)}
            </p>

            {patient?.patientNumber && (
              <p className="mt-1 text-xs text-gray-500">
                {patient.patientNumber}
              </p>
            )}
          </div>

          {/* Dentist */}

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Dentist
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-900">
              {getDentistName(dentist)}
            </p>

            {appointment?.dentistId && (
              <p className="mt-1 text-xs text-gray-500">
                Dentist ID: {appointment.dentistId}
              </p>
            )}
          </div>

          {/* Appointment Date */}

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Appointment Date
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-900">
              {formatDateTime(
                appointment?.date
              )}
            </p>
          </div>

          {/* Duration */}

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Duration
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-900">
              {appointment?.duration
                ? `${appointment.duration} minutes`
                : "Not available"}
            </p>
          </div>

          {/* Reason */}

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Reason
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-900">
              {appointment?.reason ||
                "Not specified"}
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================
          EDIT FORM
          ======================================================== */}

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
      >
        {/* Card Header */}

        <div className="border-b border-gray-200 px-6 py-5">
          <h2 className="text-lg font-semibold text-gray-900">
            Treatment Plan Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Update the editable treatment plan
            fields below.
          </p>
        </div>

        <div className="space-y-6 p-6">
          {/* ======================================================
              PATIENT
              ====================================================== */}

          <div>
            <label
              htmlFor="patient"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Patient
            </label>

            <input
              id="patient"
              type="text"
              value={getPatientName(patient)}
              readOnly
              disabled
              className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-700"
            />

            <p className="mt-1.5 text-xs text-gray-500">
              Patient cannot be changed after the
              treatment plan is created.
            </p>
          </div>

          {/* ======================================================
              APPOINTMENT
              ====================================================== */}

          <div>
            <label
              htmlFor="appointment"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Source Appointment
            </label>

            <input
              id="appointment"
              type="text"
              value={
                appointment
                  ? `Appointment #${appointment.id} — ${formatDateTime(
                      appointment.date
                    )}`
                  : `Appointment #${treatmentPlan.appointmentId}`
              }
              readOnly
              disabled
              className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-700"
            />

            <p className="mt-1.5 text-xs text-gray-500">
              The original appointment cannot be
              changed.
            </p>
          </div>

          {/* ======================================================
              NAME
              ====================================================== */}

          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Treatment Plan Name
              <span className="ml-1 text-red-500">
                *
              </span>
            </label>

            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={(event) =>
                setField(
                  "name",
                  event.target.value
                )
              }
              placeholder="Enter treatment plan name"
              required
              disabled={isUpdating}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
            />
          </div>

          {/* ======================================================
              DESCRIPTION
              ====================================================== */}

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Description
            </label>

            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={(event) =>
                setField(
                  "description",
                  event.target.value
                )
              }
              placeholder="Enter treatment plan description"
              rows={5}
              disabled={isUpdating}
              className="w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
            />

            <p className="mt-1.5 text-xs text-gray-500">
              Provide a clear description of the
              planned treatment.
            </p>
          </div>

          {/* ======================================================
              STATUS
              ====================================================== */}

          <div>
            <label
              htmlFor="status"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Treatment Plan Status
              <span className="ml-1 text-red-500">
                *
              </span>
            </label>

            <select
              id="status"
              name="status"
              value={form.status}
              onChange={(event) =>
                setField(
                  "status",
                  event.target
                    .value as TreatmentPlanStatus
                )
              }
              required
              disabled={isUpdating}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
            >
              {TREATMENT_PLAN_STATUSES.map(
                (status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                )
              )}
            </select>
          </div>

          {/* ======================================================
              TOTAL COST
              ====================================================== */}

          <div>
            <label
              htmlFor="totalCost"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Total Treatment Plan Cost
            </label>

            <div className="relative">
              <input
                id="totalCost"
                name="totalCost"
                type="number"
                min="0"
                step="0.01"
                value={form.totalCost}
                onChange={(event) =>
                  setField(
                    "totalCost",
                    event.target.value
                  )
                }
                placeholder="0.00"
                disabled={isUpdating}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 pr-16 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
              />

              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-gray-500">
                ETB
              </span>
            </div>

            <div className="mt-2 rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-600">
              Current backend value:{" "}
              <span className="font-semibold text-gray-900">
                {formatMoney(
                  treatmentPlan.totalCost
                )}
              </span>
            </div>
          </div>

          {/* ======================================================
              ORIGINAL RELATIONSHIP SUMMARY
              ====================================================== */}

          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <h3 className="text-sm font-semibold text-gray-900">
              Relationship Summary
            </h3>

            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-gray-500">
                  Treatment Plan ID
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-900">
                  #{treatmentPlan.id}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Appointment ID
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-900">
                  #{treatmentPlan.appointmentId}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Patient ID
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-900">
                  #{treatmentPlan.patientId}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================
            FORM ACTIONS
            ======================================================== */}

        <div className="flex flex-col-reverse gap-3 border-t border-gray-200 px-6 py-5 sm:flex-row sm:justify-end">
          <Link
            to={`/treatment-plans/${planId}`}
            className="inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              isUpdating || isFetching
            }
            className="inline-flex h-10 min-w-[180px] items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating ? (
              <>
                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />

                Updating...
              </>
            ) : (
              "Update Treatment Plan"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

