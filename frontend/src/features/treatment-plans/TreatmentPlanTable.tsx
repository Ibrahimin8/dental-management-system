import { Link } from "react-router-dom";

import type {
  TreatmentPlan,
} from "./treatmentPlanTypes";

import {
  calculateTreatmentPlanBudget,
} from "./treatmentPlanBudget";

interface TreatmentPlanTableProps {
  plans: TreatmentPlan[];

  onDelete?: (
    plan: TreatmentPlan,
  ) => void;
}

/**
 * ============================================================
 * HELPER FUNCTIONS
 * ============================================================
 */

/**
 * Get patient full name safely.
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
 * Format appointment date/time.
 */
function formatAppointmentDate(
  value?: string | null,
): string {
  if (!value) {
    return "No appointment date";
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
 * Format appointment status.
 */
function getAppointmentStatusClass(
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
 * Format treatment plan status.
 */
function getTreatmentPlanStatusClass(
  status: TreatmentPlan["status"],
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
 * COMPONENT
 * ============================================================
 */

export default function TreatmentPlanTable({
  plans,
  onDelete,
}: TreatmentPlanTableProps) {
  /**
   * Empty state.
   */
  if (plans.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
        No treatment plans found.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          {/* ==================================================
              TABLE HEADER
          =================================================== */}

          <thead className="bg-gray-50">
            <tr>
              {/* Plan */}

              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Plan
              </th>

              {/* Appointment */}

              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Appointment
              </th>

              {/* Patient */}

              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Patient
              </th>

              {/* Budget */}

              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Budget
              </th>

              {/* Allocated */}

              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Allocated
              </th>

              {/* Remaining */}

              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Remaining
              </th>

              {/* Status */}

              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Status
              </th>

              {/* Actions */}

              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Actions
              </th>
            </tr>
          </thead>

          {/* ==================================================
              TABLE BODY
          =================================================== */}

          <tbody className="divide-y divide-gray-200 bg-white">
            {plans.map((plan) => {
              /**
               * Calculate current budget.
               */
              const budget =
                calculateTreatmentPlanBudget(
                  plan,
                );

              /**
               * Patient name.
               */
              const patientName =
                getPatientName(plan);

              /**
               * Appointment information.
               */
              const appointment =
                plan.appointment;

              const appointmentDate =
                formatAppointmentDate(
                  appointment?.date,
                );

              const appointmentReason =
                appointment?.reason?.trim() ||
                "No reason provided";

              const appointmentStatus =
                appointment?.status ??
                "UNKNOWN";

              return (
                <tr
                  key={plan.id}
                  className="transition-colors hover:bg-gray-50"
                >
                  {/* ==================================================
                      PLAN
                  =================================================== */}

                  <td className="whitespace-nowrap px-6 py-4">
                    <Link
                      to={`/treatment-plans/${plan.id}`}
                      className="font-medium text-blue-600 hover:text-blue-800"
                    >
                      {plan.name}
                    </Link>

                    <p className="mt-1 text-xs text-gray-500">
                      Plan ID: {plan.id}
                    </p>
                  </td>

                  {/* ==================================================
                      APPOINTMENT
                  =================================================== */}

                  <td className="min-w-[240px] px-6 py-4">
                    {appointment ? (
                      <div>
                        <Link
                          to={`/appointments`}
                          className="font-medium text-gray-900 hover:text-blue-600"
                        >
                          Appointment #
                          {
                            appointment.id
                          }
                        </Link>

                        <p className="mt-1 text-sm text-gray-600">
                          {appointmentDate}
                        </p>

                        <p className="mt-1 max-w-[220px] truncate text-xs text-gray-500">
                          {appointmentReason}
                        </p>

                        <span
                          className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getAppointmentStatusClass(
                            appointmentStatus,
                          )}`}
                        >
                          {appointmentStatus}
                        </span>
                      </div>
                    ) : (
                      <div>
                        <p className="font-medium text-gray-900">
                          Appointment #
                          {
                            plan.appointmentId
                          }
                        </p>

                        <p className="mt-1 text-xs text-red-600">
                          Appointment details unavailable
                        </p>
                      </div>
                    )}
                  </td>

                  {/* ==================================================
                      PATIENT
                  =================================================== */}

                  <td className="whitespace-nowrap px-6 py-4">
                    <p className="font-medium text-gray-900">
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
                  </td>

                  {/* ==================================================
                      BUDGET
                  =================================================== */}

                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="font-medium text-gray-900">
                      {budget.planAmount.toFixed(
                        2,
                      )}
                    </span>
                  </td>

                  {/* ==================================================
                      ALLOCATED
                  =================================================== */}

                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="text-gray-700">
                      {budget.allocatedAmount.toFixed(
                        2,
                      )}
                    </span>
                  </td>

                  {/* ==================================================
                      REMAINING
                  =================================================== */}

                  <td
                    className={`whitespace-nowrap px-6 py-4 font-medium ${
                      budget.remainingAmount <=
                      0
                        ? "text-red-600"
                        : "text-green-600"
                    }`}
                  >
                    {budget.remainingAmount.toFixed(
                      2,
                    )}
                  </td>

                  {/* ==================================================
                      TREATMENT PLAN STATUS
                  =================================================== */}

                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getTreatmentPlanStatusClass(
                        plan.status,
                      )}`}
                    >
                      {plan.status}
                    </span>
                  </td>

                  {/* ==================================================
                      ACTIONS
                  =================================================== */}

                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <div className="flex justify-end gap-3">
                      {/* View */}

                      <Link
                        to={`/treatment-plans/${plan.id}`}
                        className="text-sm font-medium text-blue-600 hover:text-blue-800"
                      >
                        View
                      </Link>

                      {/* Edit */}

                      <Link
                        to={`/treatment-plans/${plan.id}/edit`}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                      >
                        Edit
                      </Link>

                      {/* Delete */}

                      {onDelete && (
                        <button
                          type="button"
                          onClick={() =>
                            onDelete(plan)
                          }
                          className="text-sm font-medium text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}