import type { Patient } from "./patientTypes";

interface PatientTableProps {
  patients: Patient[];

  loading?: boolean;

  actionLoading?: number | null;

  onView: (patient: Patient) => void;

  onEdit: (patient: Patient) => void;

  onDelete: (patient: Patient) => void;

  onActivate: (patient: Patient) => void;
}

const PatientTable = ({
  patients,
  loading = false,
  actionLoading = null,
  onView,
  onEdit,
  onDelete,
  onActivate,
}: PatientTableProps) => {
  if (loading) {
    return (
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-12 animate-pulse rounded-lg bg-gray-100"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Patient Number
              </th>

              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                First Name
              </th>

              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Last Name
              </th>

              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Gender
              </th>

              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Phone
              </th>

              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Status
              </th>

              <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {patients.map((patient) => {
              const firstName =
                patient.user?.firstName ?? "—";

              const lastName =
                patient.user?.lastName ?? "—";

              const phone =
                patient.user?.phone ?? "—";

              const isActive =
                patient.isActive !== false;

              const processing =
                actionLoading === patient.id;

              const initials =
                `${patient.user?.firstName?.charAt(0) ?? ""}${patient.user?.lastName?.charAt(0) ?? ""}`
                  .toUpperCase() || "?";

              return (
                <tr
                  key={patient.id}
                  className="transition hover:bg-gray-50"
                >
                  {/* Patient Number */}
                  <td className="whitespace-nowrap px-6 py-4">
                    <button
                      type="button"
                      onClick={() => onView(patient)}
                      className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      {patient.patientNumber}
                    </button>
                  </td>

                  {/* First Name */}
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                        {initials}
                      </div>

                      <span className="font-medium text-gray-900">
                        {firstName}
                      </span>
                    </div>
                  </td>

                  {/* Last Name */}
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                    {lastName}
                  </td>

                  {/* Gender */}
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                    {patient.gender ?? "—"}
                  </td>

                  {/* Phone */}
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                    {phone}
                  </td>

                  {/* Status */}
                  <td className="whitespace-nowrap px-6 py-4">
                    {isActive ? (
                      <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-green-500" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                        <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-gray-400" />
                        Inactive
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center justify-end gap-1">

                      {/* VIEW */}
                      <button
                        type="button"
                        onClick={() => onView(patient)}
                        title="View patient"
                        className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />

                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      </button>

                      {/* EDIT */}
                      <button
                        type="button"
                        onClick={() => onEdit(patient)}
                        title="Edit patient"
                        className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5"
                          />

                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                          />
                        </svg>
                      </button>

                      {/* ACTIVATE */}
                      {!isActive && (
                        <button
                          type="button"
                          disabled={processing}
                          onClick={() => onActivate(patient)}
                          title="Activate patient"
                          className="rounded-lg p-2 text-green-600 transition hover:bg-green-50 disabled:opacity-50"
                        >
                          {processing ? (
                            <span className="block h-5 w-5 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
                          ) : (
                            <svg
                              className="h-5 w-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4v16m8-8H4"
                              />
                            </svg>
                          )}
                        </button>
                      )}

                      {/* DEACTIVATE */}
                      {isActive && (
                        <button
                          type="button"
                          disabled={processing}
                          onClick={() => onDelete(patient)}
                          title="Deactivate patient"
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {processing ? (
                            <span className="block h-5 w-5 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
                          ) : (
                            <svg
                              className="h-5 w-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m-9 0h14"
                              />
                            </svg>
                          )}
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

      {/* Empty table */}
      {patients.length === 0 && (
        <div className="px-6 py-12 text-center">
          <p className="text-sm text-gray-500">
            No patients found.
          </p>
        </div>
      )}
    </div>
  );
};

export default PatientTable;

