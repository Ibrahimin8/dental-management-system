import { Link } from "react-router-dom";

import type {
  Treatment,
} from "./treatmentTypes";

interface TreatmentTableProps {
  treatments: Treatment[];

  onDelete?: (
    treatment: Treatment,
  ) => void;
}

export default function TreatmentTable({
  treatments,
  onDelete,
}: TreatmentTableProps) {
  if (treatments.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
        No treatments found.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Treatment
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Dentist
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Treatment Plan
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Cost
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Status
              </th>

              <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {treatments.map(
              (treatment) => {
                const dentistName =
                  treatment.dentist?.user
                    ? `${treatment.dentist.user.firstName} ${treatment.dentist.user.lastName}`
                    : `Dentist #${treatment.dentistId}`;

                return (
                  <tr key={treatment.id}>
                    <td className="px-6 py-4">
                      <Link
                        to={`/treatments/${treatment.id}`}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        {treatment.name}
                      </Link>

                      <p className="text-xs text-gray-500">
                        ID: {treatment.id}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      {dentistName}
                    </td>

                    <td className="px-6 py-4">
                      {treatment.treatmentPlan ? (
                        <Link
                          to={`/treatment-plans/${treatment.treatmentPlan.id}`}
                          className="text-blue-600 hover:underline"
                        >
                          {
                            treatment
                              .treatmentPlan
                              .name
                          }
                        </Link>
                      ) : (
                        <span className="text-gray-400">
                          No plan
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 font-medium">
                      {Number(
                        treatment.cost,
                      ).toFixed(2)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          treatment.status ===
                          "COMPLETED"
                            ? "bg-green-100 text-green-700"
                            : treatment.status ===
                                "IN_PROGRESS"
                              ? "bg-yellow-100 text-yellow-700"
                              : treatment.status ===
                                  "CANCELLED"
                                ? "bg-red-100 text-red-700"
                                : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {
                          treatment.status
                        }
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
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

                        {onDelete && (
                          <button
                            type="button"
                            onClick={() =>
                              onDelete(
                                treatment,
                              )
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
              },
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}