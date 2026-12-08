import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useGetTreatmentPlanQuery,
} from "../../features/treatment-plans/treatmentPlanApi";

import TreatmentPlanBudgetCard from "../../features/treatment-plans/TreatmentPlanBudgetCard";
import TreatmentPlanBillingBudgetCard from "../../features/treatment-plans/TreatmentPlanBillingBudgetCard";

import type {
  TreatmentPlanTreatment,
} from "../../features/treatment-plans/treatmentPlanTypes";

/**
 * ============================================================
 * FORMAT DATE
 * ============================================================
 */

function formatDate(
  value?: string | null,
): string {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleString(
    "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  );
}

/**
 * ============================================================
 * PATIENT NAME
 * ============================================================
 */

function getPatientName(
  plan: {
    patient?: {
      user?: {
        firstName?: string | null;
        lastName?: string | null;
      } | null;
    } | null;
    patientId: number;
  },
): string {
  const firstName =
    plan.patient?.user?.firstName ?? "";

  const lastName =
    plan.patient?.user?.lastName ?? "";

  const fullName =
    `${firstName} ${lastName}`.trim();

  return (
    fullName ||
    `Patient #${plan.patientId}`
  );
}

/**
 * ============================================================
 * DENTIST NAME
 * ============================================================
 */

function getDentistName(
  plan: {
    appointment?: {
      dentist?: {
        user?: {
          firstName?: string | null;
          lastName?: string | null;
        } | null;
      } | null;
    } | null;
    appointmentId: number;
  },
): string {
  const firstName =
    plan.appointment?.dentist?.user
      ?.firstName ?? "";

  const lastName =
    plan.appointment?.dentist?.user
      ?.lastName ?? "";

  const fullName =
    `${firstName} ${lastName}`.trim();

  return (
    fullName ||
    "Dentist information unavailable"
  );
}

/**
 * ============================================================
 * STATUS CLASS
 * ============================================================
 */

function getStatusClass(
  status?: string | null,
): string {
  switch (status) {
    case "SCHEDULED":
      return "bg-yellow-100 text-yellow-700";

    case "CONFIRMED":
      return "bg-green-100 text-green-700";

    case "CHECKED_IN":
      return "bg-blue-100 text-blue-700";

    case "COMPLETED":
      return "bg-gray-100 text-gray-700";

    case "CANCELLED":
      return "bg-red-100 text-red-700";

    case "NO_SHOW":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

/**
 * ============================================================
 * TREATMENT PLAN STATUS CLASS
 * ============================================================
 */

function getPlanStatusClass(
  status: string,
): string {
  switch (status) {
    case "ACTIVE":
      return "bg-green-100 text-green-700";

    case "COMPLETED":
      return "bg-blue-100 text-blue-700";

    case "CANCELLED":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

/**
 * ============================================================
 * TREATMENT STATUS CLASS
 * ============================================================
 */

function getTreatmentStatusClass(
  status?: string | null,
): string {
  switch (status) {
    case "PLANNED":
      return "bg-yellow-100 text-yellow-700";

    case "IN_PROGRESS":
      return "bg-blue-100 text-blue-700";

    case "COMPLETED":
      return "bg-green-100 text-green-700";

    case "CANCELLED":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

/**
 * ============================================================
 * TREATMENT COST
 * ============================================================
 */

function getTreatmentCost(
  treatment: TreatmentPlanTreatment,
): number {
  const cost =
    Number(treatment.cost);

  return Number.isFinite(cost)
    ? cost
    : 0;
}

/**
 * ============================================================
 * ERROR HELPER
 * ============================================================
 */

function getErrorMessage(
  error: unknown,
): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null
  ) {
    const possibleError =
      error as {
        message?: string;

        data?: {
          message?: string | string[];
        };

        error?: string;
      };

    const message =
      possibleError.message ??
      possibleError.data?.message ??
      possibleError.error;

    if (Array.isArray(message)) {
      return message.join(", ");
    }

    if (typeof message === "string") {
      return message;
    }
  }

  return "Unable to load treatment plan.";
}

/**
 * ============================================================
 * COMPONENT
 * ============================================================
 */

export default function TreatmentPlanDetailsPage() {
  const navigate = useNavigate();

  const { id } = useParams();

  /**
   * ----------------------------------------------------------
   * Validate route ID
   * ----------------------------------------------------------
   */

  const planId = Number(id);

  const validId =
    Number.isInteger(planId) &&
    planId > 0;

  /**
   * ----------------------------------------------------------
   * Load treatment plan
   * ----------------------------------------------------------
   */

  const {
    data: plan,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } =
    useGetTreatmentPlanQuery(
      planId,
      {
        skip: !validId,
      },
    );

  /**
   * ==========================================================
   * INVALID ID
   * ==========================================================
   */

  if (!validId) {
    return (
      <div className="space-y-6 p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h1 className="text-xl font-semibold text-red-800">
            Invalid Treatment Plan
          </h1>

          <p className="mt-2 text-sm text-red-700">
            The treatment plan ID is not valid.
          </p>

          <button
            type="button"
            onClick={() =>
              navigate(
                "/treatment-plans",
              )
            }
            className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Back to Treatment Plans
          </button>
        </div>
      </div>
    );
  }

  /**
   * ==========================================================
   * LOADING
   * ==========================================================
   */

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <Link
              to="/treatment-plans"
              className="text-gray-500 hover:text-gray-900"
            >
              Treatment Plans
            </Link>

            <span className="text-gray-400">
              /
            </span>

            <span className="text-gray-700">
              Details
            </span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Treatment Plan
          </h1>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

          <p className="mt-4 text-sm text-gray-500">
            Loading treatment plan...
          </p>
        </div>
      </div>
    );
  }

  /**
   * ==========================================================
   * ERROR
   * ==========================================================
   */

  if (isError || !plan) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <Link
              to="/treatment-plans"
              className="text-gray-500 hover:text-gray-900"
            >
              Treatment Plans
            </Link>

            <span className="text-gray-400">
              /
            </span>

            <span className="text-gray-700">
              Details
            </span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Treatment Plan
          </h1>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="text-base font-semibold text-red-800">
            Unable to load treatment plan
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {getErrorMessage(error)}
          </p>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() =>
                refetch()
              }
              disabled={isFetching}
              className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              {isFetching
                ? "Retrying..."
                : "Try Again"}
            </button>

            <Link
              to="/treatment-plans"
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Back
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /**
   * ==========================================================
   * DATA
   * ==========================================================
   */

  const patientName =
    getPatientName(plan);

  const dentistName =
    getDentistName(plan);

  const appointment =
    plan.appointment;

  const treatments =
    plan.treatments ?? [];

  const totalTreatmentCost =
    treatments.reduce(
      (total, treatment) =>
        total +
        getTreatmentCost(
          treatment,
        ),
      0,
    );

  /**
   * ==========================================================
   * RENDER
   * ==========================================================
   */

  return (
    <div className="space-y-6 p-6">

      {/* ======================================================
          HEADER
      ======================================================= */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <Link
              to="/treatment-plans"
              className="text-gray-500 transition hover:text-gray-900"
            >
              Treatment Plans
            </Link>

            <span className="text-gray-400">
              /
            </span>

            <span className="text-gray-700">
              {plan.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              {plan.name}
            </h1>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${getPlanStatusClass(
                plan.status,
              )}`}
            >
              {plan.status}
            </span>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Treatment Plan #{plan.id}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Refresh */}

          <button
            type="button"
            onClick={() =>
              refetch()
            }
            disabled={isFetching}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isFetching
              ? "Refreshing..."
              : "Refresh"}
          </button>

          {/* Edit */}

          <Link
            to={`/treatment-plans/${plan.id}/edit`}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Edit Plan
          </Link>

          {/* Back */}

          <Link
            to="/treatment-plans"
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Back
          </Link>
        </div>
      </div>

      {/* ======================================================
          APPOINTMENT CARD
      ======================================================= */}

      <div className="rounded-xl border border-blue-200 bg-blue-50 shadow-sm">

        <div className="border-b border-blue-200 px-6 py-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-blue-900">
                Source Appointment
              </h2>

              <p className="mt-1 text-sm text-blue-700">
                Appointment #
                {plan.appointmentId}
              </p>
            </div>

            {appointment?.status && (
              <span
                className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
                  appointment.status,
                )}`}
              >
                {appointment.status}
              </span>
            )}
          </div>
        </div>

        <div className="p-6">

          {appointment ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

              {/* Patient */}

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
                  Patient
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {patientName}
                </p>

                {plan.patient
                  ?.patientNumber && (
                  <p className="mt-1 text-xs text-gray-500">
                    {
                      plan.patient
                        .patientNumber
                    }
                  </p>
                )}
              </div>

              {/* Dentist */}

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
                  Dentist
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  Dr.{" "}
                  {dentistName}
                </p>

                {appointment.dentist
                  ?.id && (
                  <p className="mt-1 text-xs text-gray-500">
                    Dentist ID:{" "}
                    {
                      appointment
                        .dentist.id
                    }
                  </p>
                )}
              </div>

              {/* Date */}

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
                  Date & Time
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {formatDate(
                    appointment.date,
                  )}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Duration:{" "}
                  {
                    appointment.duration
                  }{" "}
                  minutes
                </p>
              </div>

              {/* Reason */}

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
                  Reason
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {appointment.reason?.trim() ||
                    "No reason provided"}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Type:{" "}
                  {appointment.type}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <p className="text-sm font-medium text-yellow-800">
                Appointment details are
                unavailable.
              </p>

              <p className="mt-1 text-xs text-yellow-700">
                Appointment ID:{" "}
                {plan.appointmentId}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ======================================================
          PATIENT / PLAN OVERVIEW
      ======================================================= */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Patient */}

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            Patient Information
          </h2>

          <div className="mt-5 space-y-4">

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Patient Name
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {patientName}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Patient Number
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {
                  plan.patient
                    ?.patientNumber ||
                  `Patient #${plan.patientId}`
                }
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Patient ID
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {plan.patientId}
              </p>
            </div>
          </div>
        </div>

        {/* Plan */}

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            Plan Information
          </h2>

          <div className="mt-5 space-y-4">

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Plan Name
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {plan.name}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Plan ID
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {plan.id}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Created
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {formatDate(
                  plan.createdAt,
                )}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Last Updated
              </p>

              <p className="mt-1 font-medium text-gray-900">
                {formatDate(
                  plan.updatedAt,
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
          DESCRIPTION
      ======================================================= */}

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">
          Treatment Plan Description
        </h2>

        {plan.description?.trim() ? (
          <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-gray-700">
            {plan.description}
          </p>
        ) : (
          <p className="mt-4 text-sm italic text-gray-500">
            No description provided.
          </p>
        )}
      </div>

      {/* ======================================================
          BUDGET
      ======================================================= */}

      <TreatmentPlanBudgetCard
        plan={plan}
      />

      <TreatmentPlanBillingBudgetCard planId={plan.id} />

      {/* ======================================================
          TREATMENT SUMMARY
      ======================================================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* Count */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Treatments
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900">
            {treatments.length}
          </p>
        </div>

        {/* Allocated */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Allocated Cost
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900">
            {totalTreatmentCost.toFixed(
              2,
            )}{" "}
            ETB
          </p>
        </div>

        {/* Plan Budget */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Plan Budget
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900">
            {(
              Number(
                plan.totalCost,
              ) || 0
            ).toFixed(2)}{" "}
            ETB
          </p>
        </div>
      </div>

      {/* ======================================================
          TREATMENTS
      ======================================================= */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        {/* Header */}

        <div className="flex flex-col gap-3 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Treatments
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Treatments currently allocated to this
              treatment plan.
            </p>
          </div>

          <Link
            to="/treatments/new"
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Add Treatment
          </Link>
        </div>

        {/* Empty */}

        {treatments.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="text-base font-semibold text-gray-900">
              No treatments added
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              No treatments have been allocated to this
              treatment plan yet.
            </p>

            <Link
              to="/treatments/new"
              className="mt-4 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Create Treatment
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">

              {/* Table Header */}

              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Treatment
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Description
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Dental Record
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Dentist ID
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Cost
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>

                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              {/* Table Body */}

              <tbody className="divide-y divide-gray-200 bg-white">
                {treatments.map(
                  (treatment) => (
                    <tr
                      key={
                        treatment.id
                      }
                      className="transition-colors hover:bg-gray-50"
                    >
                      {/* Treatment */}

                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">
                          {
                            treatment.name
                          }
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Treatment #
                          {
                            treatment.id
                          }
                        </p>
                      </td>

                      {/* Description */}

                      <td className="max-w-[240px] px-6 py-4">
                        <p className="truncate text-sm text-gray-700">
                          {
                            treatment.description?.trim() ||
                            "No description"
                          }
                        </p>
                      </td>

                      {/* Dental Record */}

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                        {treatment.dentalRecordId ??
                          "Not linked"}
                      </td>

                      {/* Dentist */}

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                        {
                          treatment.dentistId
                        }
                      </td>

                      {/* Cost */}

                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                        {getTreatmentCost(
                          treatment,
                        ).toFixed(
                          2,
                        )}{" "}
                        ETB
                      </td>

                      {/* Status */}

                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${getTreatmentStatusClass(
                            treatment.status,
                          )}`}
                        >
                          {
                            treatment.status ??
                              "UNKNOWN"
                          }
                        </span>
                      </td>

                      {/* Actions */}

                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <div className="flex justify-end gap-3">
                          <Link
                            to={`/treatments/${treatment.id}`}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800"
                          >
                            View
                          </Link>

                          <Link
                            to={`/treatments/${treatment.id}/edit`}
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                          >
                            Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ======================================================
          FOOTER ACTIONS
      ======================================================= */}

      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-between">

        <Link
          to="/treatment-plans"
          className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          ← Back to Treatment Plans
        </Link>

        <Link
          to={`/treatment-plans/${plan.id}/edit`}
          className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Edit Treatment Plan
        </Link>
      </div>
    </div>
  );
}

