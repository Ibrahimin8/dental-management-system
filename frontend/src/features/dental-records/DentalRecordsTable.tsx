import type {
  DentalRecord,
} from "./dentalRecordTypes";

interface DentalRecordsTableProps {
  records: DentalRecord[];

  onView: (
    record: DentalRecord,
  ) => void;

  onEdit: (
    record: DentalRecord,
  ) => void;

  onDelete: (
    record: DentalRecord,
  ) => void;
}

/* ============================================================
   PATIENT NAME
============================================================ */

function getPatientName(
  record: DentalRecord,
): string {
  const firstName =
    record.patient?.user?.firstName ??
    "";

  const lastName =
    record.patient?.user?.lastName ??
    "";

  return (
    `${firstName} ${lastName}`.trim() ||
    "Unknown Patient"
  );
}

/* ============================================================
   DENTIST NAME
============================================================ */

function getDentistName(
  record: DentalRecord,
): string {
  const firstName =
    record.dentist?.user?.firstName ??
    "";

  const lastName =
    record.dentist?.user?.lastName ??
    "";

  return (
    `${firstName} ${lastName}`.trim() ||
    "Unknown Dentist"
  );
}

/* ============================================================
   DATE
============================================================ */

function formatDate(
  value?: string | null,
): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString(
    undefined,
    {
      year: "numeric",
      month: "short",
      day: "2-digit",
    },
  );
}

/* ============================================================
   DATE + TIME
============================================================ */

function formatDateTime(
  value?: string | null,
): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString(
    undefined,
    {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    },
  );
}


/* ============================================================
   TRUNCATE
============================================================ */

function truncate(
  value?: string | null,
  maxLength = 60,
): string {
  if (!value) {
    return "—";
  }

  if (value.length <= maxLength) {
    return value;
  }

  return `${value.substring(
    0,
    maxLength,
  )}...`;
}

/* ============================================================
   COMPONENT
============================================================ */

export default function DentalRecordsTable({
  records,
  onView,
  onEdit,
  onDelete,
}: DentalRecordsTableProps) {
  if (records.length === 0) {
    return (
      <div className="flex min-h-[220px] items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50">
        <div className="text-center">
          <p className="text-base font-medium text-gray-700">
            No dental records found
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Create a dental record to see it here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              ID
            </th>

            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Appointment
            </th>

            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Patient
            </th>

            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Tooth
            </th>

            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Examination
            </th>

            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Diagnosis
            </th>

            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Dentist
            </th>

            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Date
            </th>

            <th
              scope="col"
              className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 bg-white">
          {records.map((record) => (
            <tr
              key={record.id}
              className="transition hover:bg-gray-50"
            >
              {/* ID */}

              <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-900">
                #{record.id}
              </td>

              {/* APPOINTMENT */}

              <td className="px-4 py-4">
                <div className="text-sm font-medium text-gray-900">
                  #{record.appointmentId}
                </div>

                <div className="mt-1 text-xs text-gray-500">
                  {formatDateTime(
                    record.appointment?.date,
                  )}
                </div>

                {record.appointment?.reason && (
                  <div className="mt-1 max-w-[180px] text-xs text-gray-400">
                    {truncate(
                      record.appointment.reason,
                      35,
                    )}
                  </div>
                )}
              </td>

              {/* PATIENT */}

              <td className="px-4 py-4">
                <div className="text-sm font-medium text-gray-900">
                  {getPatientName(record)}
                </div>

                <div className="mt-1 text-xs text-gray-500">
                  {record.patient
                    ?.patientNumber ??
                    "—"}
                </div>
              </td>

              {/* TOOTH */}

              <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">
                {record.toothNumber || "—"}
              </td>

              {/* EXAMINATION */}

              <td className="max-w-xs px-4 py-4 text-sm text-gray-700">
                {truncate(
                  record.examination,
                )}
              </td>

              {/* DIAGNOSIS */}

              <td className="max-w-xs px-4 py-4 text-sm text-gray-700">
                {truncate(
                  record.diagnosis,
                )}
              </td>

              {/* DENTIST */}

              <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">
                {getDentistName(record)}
              </td>

              {/* DATE */}

              <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-500">
                {formatDate(
                  record.createdAt,
                )}
              </td>

              {/* ACTIONS */}

              <td className="whitespace-nowrap px-4 py-4 text-right text-sm">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onView(record)
                    }
                    className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100"
                  >
                    View
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onEdit(record)
                    }
                    className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onDelete(record)
                    }
                    className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}