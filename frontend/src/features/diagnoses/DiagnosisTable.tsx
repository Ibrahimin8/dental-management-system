import { Link } from "react-router-dom";

import type {
  Diagnosis,
} from "./diagnosisTypes";

interface DiagnosisTableProps {
  diagnoses: Diagnosis[];

  onDelete?: (
    diagnosis: Diagnosis,
  ) => void;
}

export default function DiagnosisTable({
  diagnoses,
  onDelete,
}: DiagnosisTableProps) {
  if (diagnoses.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
        No diagnoses found.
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
                Code
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Description
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Patient
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Dentist
              </th>

              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                Appointment
              </th>

              <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {diagnoses.map(
              (diagnosis) => {
                const patientName =
                  diagnosis.patient?.user
                    ? `${diagnosis.patient.user.firstName} ${diagnosis.patient.user.lastName}`
                    : `Patient #${diagnosis.patientId}`;

                const dentistName =
                  diagnosis.dentist?.user
                    ? `${diagnosis.dentist.user.firstName} ${diagnosis.dentist.user.lastName}`
                    : `Dentist #${diagnosis.dentistId}`;

                const appointmentDate =
                  diagnosis.appointment
                    ?.date
                    ? new Date(
                        diagnosis.appointment.date,
                      ).toLocaleDateString(
                        undefined,
                        {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        },
                      )
                    : `#${diagnosis.appointmentId}`;

                return (
                  <tr key={diagnosis.id}>
                    <td className="px-6 py-4">
                      <Link
                        to={`/diagnoses/${diagnosis.id}`}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        {diagnosis.code}
                      </Link>

                      <p className="text-xs text-gray-500">
                        ID: {diagnosis.id}
                      </p>
                    </td>

                    <td className="max-w-xs truncate px-6 py-4">
                      {
                        diagnosis.description
                      }
                    </td>

                    <td className="px-6 py-4">
                      {patientName}
                    </td>

                    <td className="px-6 py-4">
                      {dentistName}
                    </td>

                    <td className="px-6 py-4">
                      {appointmentDate}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-3">
                        <Link
                          to={`/diagnoses/${diagnosis.id}`}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                          View
                        </Link>

                        <Link
                          to={`/diagnoses/${diagnosis.id}/edit`}
                          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          Edit
                        </Link>

                        {onDelete && (
                          <button
                            type="button"
                            onClick={() =>
                              onDelete(
                                diagnosis,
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
