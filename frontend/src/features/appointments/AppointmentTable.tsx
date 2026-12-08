import {
  Appointment,
  AppointmentStatus,
} from './appointmentTypes';

interface AppointmentTableProps {
  appointments: Appointment[];
  onEdit: (appointment: Appointment) => void;
  onStatusChange: (
    appointment: Appointment,
    status: AppointmentStatus,
  ) => void;
}

function formatDate(date: string): string {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return '—';
  }

  return value.toLocaleString();
}

function getPatientName(
  appointment: Appointment,
): string {
  const firstName =
    appointment.patient?.user?.firstName ?? '';

  const lastName =
    appointment.patient?.user?.lastName ?? '';

  return `${firstName} ${lastName}`.trim() || 'Unknown';
}

function getDentistName(
  appointment: Appointment,
): string {
  const firstName =
    appointment.dentist?.user?.firstName ?? '';

  const lastName =
    appointment.dentist?.user?.lastName ?? '';

  return `${firstName} ${lastName}`.trim() || 'Unknown';
}

function getStatusClass(
  status: AppointmentStatus,
): string {
  switch (status) {
    case 'SCHEDULED':
      return 'bg-blue-100 text-blue-800';

    case 'CONFIRMED':
      return 'bg-green-100 text-green-800';

    case 'CHECKED_IN':
      return 'bg-purple-100 text-purple-800';

    case 'COMPLETED':
      return 'bg-emerald-100 text-emerald-800';

    case 'CANCELLED':
      return 'bg-red-100 text-red-800';

    case 'NO_SHOW':
      return 'bg-gray-200 text-gray-800';

    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export default function AppointmentTable({
  appointments,
  onEdit,
  onStatusChange,
}: AppointmentTableProps) {
  if (appointments.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
        No appointments found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border bg-white">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              Date & Time
            </th>

            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              Patient Number
            </th>

            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              Patient
            </th>

            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              Dentist
            </th>

            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              Reason
            </th>

            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              Status
            </th>

            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 bg-white">
          {appointments.map((appointment) => (
            <tr
              key={appointment.id}
              className="hover:bg-gray-50"
            >
              <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">
                {formatDate(appointment.date)}
              </td>

              <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-gray-900">
                {appointment.patient?.patientNumber ?? '—'}
              </td>

              <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">
                {getPatientName(appointment)}
              </td>

              <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">
                {getDentistName(appointment)}
              </td>

              <td className="max-w-xs px-4 py-4 text-sm text-gray-700">
                <span className="line-clamp-2">
                  {appointment.reason || '—'}
                </span>
              </td>

              <td className="whitespace-nowrap px-4 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                    appointment.status,
                  )}`}
                >
                  {appointment.status.replace(
                    '_',
                    ' ',
                  )}
                </span>
              </td>

              <td className="whitespace-nowrap px-4 py-4 text-right">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onEdit(appointment)
                    }
                    className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    Edit
                  </button>

                  <select
                    value={appointment.status}
                    onChange={(event) =>
                      onStatusChange(
                        appointment,
                        event.target
                          .value as AppointmentStatus,
                      )
                    }
                    className="rounded-md border border-gray-300 px-2 py-1.5 text-xs"
                    aria-label="Change appointment status"
                  >
                    <option value="SCHEDULED">
                      Scheduled
                    </option>

                    <option value="CONFIRMED">
                      Confirmed
                    </option>

                    <option value="CHECKED_IN">
                      Checked In
                    </option>

                    <option value="COMPLETED">
                      Completed
                    </option>

                    <option value="CANCELLED">
                      Cancelled
                    </option>

                    <option value="NO_SHOW">
                      No Show
                    </option>
                  </select>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}