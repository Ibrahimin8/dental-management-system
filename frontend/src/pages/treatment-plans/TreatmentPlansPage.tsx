import {
  useMemo,
  useState,
} from "react";

import { Link } from "react-router-dom";

import TreatmentPlanTable from "../../features/treatment-plans/TreatmentPlanTable";

import DeleteTreatmentPlanModal from "../../features/treatment-plans/DeleteTreatmentPlanModal";

import {
  useDeleteTreatmentPlanMutation,
  useGetTreatmentPlansQuery,
} from "../../features/treatment-plans/treatmentPlanApi";

import type {
  TreatmentPlan,
  TreatmentPlanStatus,
} from "../../features/treatment-plans/treatmentPlanTypes";

/**
 * ============================================================
 * ERROR HELPER
 * ============================================================
 */

function getErrorMessage(
  error: unknown,
  fallback: string,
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
      };

    const message =
      possibleError.message ??
      possibleError.data?.message;

    if (Array.isArray(message)) {
      return message.join(", ");
    }

    if (typeof message === "string") {
      return message;
    }
  }

  return fallback;
}

/**
 * ============================================================
 * PATIENT NAME HELPER
 * ============================================================
 */

function getPatientName(
  plan: TreatmentPlan,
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
 * COMPONENT
 * ============================================================
 */

export default function TreatmentPlansPage() {
  /**
   * ==========================================================
   * RTK QUERY
   * ==========================================================
   */

  const {
    data: treatmentPlans = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetTreatmentPlansQuery();

  /**
   * ==========================================================
   * DELETE MUTATION
   * ==========================================================
   */

  const [
    deleteTreatmentPlan,
    {
      isLoading: isDeleting,
    },
  ] = useDeleteTreatmentPlanMutation();

  /**
   * ==========================================================
   * LOCAL STATE
   * ==========================================================
   */

  const [search, setSearch] =
    useState("");

  const [
    statusFilter,
    setStatusFilter,
  ] = useState<
    TreatmentPlanStatus | "ALL"
  >("ALL");

  const [
    selectedPlan,
    setSelectedPlan,
  ] = useState<TreatmentPlan | null>(
    null,
  );

  const [
    pageError,
    setPageError,
  ] = useState("");

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  /**
   * ==========================================================
   * FILTER TREATMENT PLANS
   * ==========================================================
   */

  const filteredPlans =
    useMemo(() => {
      const normalizedSearch =
        search.trim().toLowerCase();

      return treatmentPlans.filter(
        (plan) => {
          /**
           * Status filter.
           */
          if (
            statusFilter !== "ALL" &&
            plan.status !== statusFilter
          ) {
            return false;
          }

          /**
           * Search.
           */
          if (!normalizedSearch) {
            return true;
          }

          const patientName =
            getPatientName(plan);

          const patientNumber =
            plan.patient
              ?.patientNumber ?? "";

          const planName =
            plan.name ?? "";

          const description =
            plan.description ?? "";

          const appointmentId =
            String(
              plan.appointmentId ?? "",
            );

          const appointmentReason =
            plan.appointment
              ?.reason ?? "";

          const appointmentStatus =
            plan.appointment
              ?.status ?? "";

          const searchableText =
            [
              planName,
              description,
              patientName,
              patientNumber,
              appointmentId,
              appointmentReason,
              appointmentStatus,
              plan.status,
            ]
              .join(" ")
              .toLowerCase();

          return searchableText.includes(
            normalizedSearch,
          );
        },
      );
    }, [
      treatmentPlans,
      search,
      statusFilter,
    ]);

  /**
   * ==========================================================
   * DELETE PLAN
   * ==========================================================
   */

  async function handleDelete() {
    if (!selectedPlan) {
      return;
    }

    try {
      setPageError("");
      setSuccessMessage("");

      await deleteTreatmentPlan(
        selectedPlan.id,
      ).unwrap();

      setSuccessMessage(
        `Treatment plan "${selectedPlan.name}" was deleted successfully.`,
      );

      setSelectedPlan(null);

      /**
       * RTK Query invalidates the LIST tag, so the query
       * refreshes automatically.
       */
    } catch (error) {
      setPageError(
        getErrorMessage(
          error,
          "Failed to delete treatment plan.",
        ),
      );
    }
  }

  /**
   * ==========================================================
   * CLEAR FILTERS
   * ==========================================================
   */

  function clearFilters() {
    setSearch("");
    setStatusFilter("ALL");
  }

  /**
   * ==========================================================
   * LOADING STATE
   * ==========================================================
   */

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Treatment Plans
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Loading treatment plans...
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

          <p className="mt-4 text-sm text-gray-500">
            Loading treatment plans...
          </p>
        </div>
      </div>
    );
  }

  /**
   * ==========================================================
   * ERROR STATE
   * ==========================================================
   */

  if (isError) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Treatment Plans
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage patient treatment plans and budgets.
          </p>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="text-base font-semibold text-red-800">
            Unable to load treatment plans
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {getErrorMessage(
              error,
              "Failed to load treatment plans.",
            )}
          </p>

          <button
            type="button"
            onClick={() => {
              setPageError("");
              setSuccessMessage("");
              refetch();
            }}
            className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  /**
   * ==========================================================
   * SUMMARY COUNTS
   * ==========================================================
   */

  const totalPlans =
    treatmentPlans.length;

  const activePlans =
    treatmentPlans.filter(
      (plan) =>
        plan.status === "ACTIVE",
    ).length;

  const completedPlans =
    treatmentPlans.filter(
      (plan) =>
        plan.status === "COMPLETED",
    ).length;

  const cancelledPlans =
    treatmentPlans.filter(
      (plan) =>
        plan.status === "CANCELLED",
    ).length;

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
          <h1 className="text-2xl font-bold text-gray-900">
            Treatment Plans
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage patient treatment plans,
            appointments, treatments, and budgets.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Refresh */}

          <button
            type="button"
            onClick={() => {
              setPageError("");
              setSuccessMessage("");
              refetch();
            }}
            disabled={isFetching}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isFetching
              ? "Refreshing..."
              : "Refresh"}
          </button>

          {/* New Treatment Plan */}

          <Link
            to="/treatment-plans/new"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + New Treatment Plan
          </Link>
        </div>
      </div>

      {/* ======================================================
          SUCCESS MESSAGE
      ======================================================= */}

      {successMessage && (
        <div
          role="status"
          className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          {successMessage}
        </div>
      )}

      {/* ======================================================
          ERROR MESSAGE
      ======================================================= */}

      {pageError && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {pageError}
        </div>
      )}

      {/* ======================================================
          SUMMARY CARDS
      ======================================================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* Total */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Plans
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900">
            {totalPlans}
          </p>
        </div>

        {/* Active */}

        <div className="rounded-xl border border-green-200 bg-green-50 p-5 shadow-sm">
          <p className="text-sm font-medium text-green-700">
            Active Plans
          </p>

          <p className="mt-2 text-2xl font-bold text-green-800">
            {activePlans}
          </p>
        </div>

        {/* Completed */}

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 shadow-sm">
          <p className="text-sm font-medium text-blue-700">
            Completed Plans
          </p>

          <p className="mt-2 text-2xl font-bold text-blue-800">
            {completedPlans}
          </p>
        </div>

        {/* Cancelled */}

        <div className="rounded-xl border border-red-200 bg-red-50 p-5 shadow-sm">
          <p className="text-sm font-medium text-red-700">
            Cancelled Plans
          </p>

          <p className="mt-2 text-2xl font-bold text-red-800">
            {cancelledPlans}
          </p>
        </div>
      </div>

      {/* ======================================================
          SEARCH + FILTERS
      ======================================================= */}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_220px_auto]">

          {/* Search */}

          <div>
            <label
              htmlFor="treatment-plan-search"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Search
            </label>

            <input
              id="treatment-plan-search"
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
              placeholder="Search plan, patient, appointment, reason..."
              className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Status */}

          <div>
            <label
              htmlFor="treatment-plan-status"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Status
            </label>

            <select
              id="treatment-plan-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target
                    .value as
                    | TreatmentPlanStatus
                    | "ALL",
                )
              }
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">
                All Statuses
              </option>

              <option value="ACTIVE">
                Active
              </option>

              <option value="COMPLETED">
                Completed
              </option>

              <option value="CANCELLED">
                Cancelled
              </option>
            </select>
          </div>

          {/* Clear */}

          <div className="flex items-end">
            <button
              type="button"
              onClick={clearFilters}
              disabled={
                !search &&
                statusFilter === "ALL"
              }
              className="w-full rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Result count */}

        <div className="mt-4 flex flex-col gap-1 border-t border-gray-100 pt-4 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Showing{" "}
            <span className="font-medium text-gray-900">
              {filteredPlans.length}
            </span>{" "}
            of{" "}
            <span className="font-medium text-gray-900">
              {totalPlans}
            </span>{" "}
            treatment plans
          </span>

          {(search ||
            statusFilter !== "ALL") && (
            <span>
              Filters applied
            </span>
          )}
        </div>
      </div>

      {/* ======================================================
          EMPTY FILTER RESULT
      ======================================================= */}

      {filteredPlans.length === 0 &&
      treatmentPlans.length > 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            No matching treatment plans
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Try changing your search text or status
            filter.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        /* ====================================================
           TREATMENT PLAN TABLE
        ===================================================== */

        <TreatmentPlanTable
          plans={filteredPlans}
          onDelete={(plan) => {
            setPageError("");
            setSuccessMessage("");
            setSelectedPlan(plan);
          }}
        />
      )}

      {/* ======================================================
          DELETE CONFIRMATION MODAL
      ======================================================= */}

      <DeleteTreatmentPlanModal
        plan={selectedPlan}
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!isDeleting) {
            setSelectedPlan(null);
          }
        }}
      />
    </div>
  );
}