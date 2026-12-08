import {
  FormEvent,
  useEffect,
  useState,
} from "react";

import type {
  Appointment,
  UpdateAppointmentPayload,
} from "./appointmentTypes";

import type { Patient } from "../patients/patientTypes";
import type { Dentist } from "../dentists/dentistTypes";

interface EditAppointmentModalProps {
  appointment: Appointment | null;
  patients: Patient[];
  dentists: Dentist[];
  loadingOptions?: boolean;
  onClose: () => void;
  onSave: (
    id: number,
    payload: UpdateAppointmentPayload,
  ) => Promise<void>;
}

interface FormState {
  patientNumber: string;
  dentistId: string;
  date: string;
  reason: string;
  notes: string;
}

/**
 * Converts an ISO date string into the format required by
 * <input type="datetime-local" />
 */
function toDateTimeLocal(value?: string | null): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

/**
 * Gets the patient's full name safely from the nested user object.
 */
function getPatientName(patient: Patient): string {
  const firstName = patient.user?.firstName ?? "";
  const lastName = patient.user?.lastName ?? "";

  const fullName = `${firstName} ${lastName}`.trim();

  return fullName || "Unnamed Patient";
}

/**
 * Gets the dentist's full name safely from the nested user object.
 */
function getDentistName(dentist: Dentist): string {
  const firstName = dentist.user?.firstName ?? "";
  const lastName = dentist.user?.lastName ?? "";

  const fullName = `${firstName} ${lastName}`.trim();

  return fullName || `Dentist #${dentist.id}`;
}

export default function EditAppointmentModal({
  appointment,
  patients,
  dentists,
  loadingOptions = false,
  onClose,
  onSave,
}: EditAppointmentModalProps) {
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [form, setForm] = useState<FormState>({
    patientNumber: "",
    dentistId: "",
    date: "",
    reason: "",
    notes: "",
  });

  /**
   * Populate the form whenever a different appointment
   * is selected.
   */
  useEffect(() => {
    if (!appointment) {
      return;
    }

    setForm({
      patientNumber:
        appointment.patient?.patientNumber ?? "",

      dentistId:
        appointment.dentistId?.toString() ?? "",

      date:
        toDateTimeLocal(appointment.date),

      reason:
        appointment.reason ?? "",

      notes:
        appointment.notes ?? "",
    });

    setError("");
  }, [appointment]);

  /**
   * Modal is not rendered when there is no appointment.
   */
  if (!appointment) {
    return null;
  }

  const appointmentId = appointment.id;

  /**
   * Generic form field updater.
   */
  function updateField(
    field: keyof FormState,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  /**
   * Submit appointment update.
   */
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");

    /**
     * Validate patient.
     */
    if (!form.patientNumber) {
      setError("Please select a patient.");
      return;
    }

    /**
     * Validate dentist.
     */
    if (!form.dentistId) {
      setError("Please select a dentist.");
      return;
    }

    /**
     * Validate date.
     */
    if (!form.date) {
      setError(
        "Please select the appointment date and time.",
      );
      return;
    }

    const selectedDate = new Date(form.date);

    if (Number.isNaN(selectedDate.getTime())) {
      setError("Invalid appointment date.");
      return;
    }

    /**
     * Build backend payload.
     *
     * Important:
     * patientNumber is selected from the patient dropdown.
     * It is NOT manually entered by the user.
     */
    const payload: UpdateAppointmentPayload = {
      patientNumber: form.patientNumber,

      dentistId: Number(form.dentistId),

      date: selectedDate.toISOString(),

      reason:
        form.reason.trim() || undefined,

      notes:
        form.notes.trim() || undefined,
    };

    try {
      setSaving(true);

      await onSave(
        appointmentId,
        payload,
      );

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update appointment.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-appointment-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">

        {/* =====================================================
            HEADER
        ====================================================== */}
        <div className="flex items-center justify-between border-b px-6 py-4">

          <div>
            <h2
              id="edit-appointment-title"
              className="text-xl font-semibold text-gray-900"
            >
              Edit Appointment
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Appointment #{appointment.id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-md p-2 text-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            ×
          </button>

        </div>

        {/* =====================================================
            FORM
        ====================================================== */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-6"
        >

          {/* ERROR */}
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* ===================================================
              PATIENT
          ==================================================== */}
          <div>
            <label
              htmlFor="edit-patient"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Patient
            </label>

            <select
              id="edit-patient"
              value={form.patientNumber}
              onChange={(event) =>
                updateField(
                  "patientNumber",
                  event.target.value,
                )
              }
              disabled={
                loadingOptions || saving
              }
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            >
              <option value="">
                Select patient
              </option>

              {patients.map((patient) => (
                <option
                  key={patient.id}
                  value={patient.patientNumber}
                >
                  {patient.patientNumber} —{" "}
                  {getPatientName(patient)}
                  {!patient.isActive
                    ? " (Inactive)"
                    : ""}
                </option>
              ))}
            </select>

            <p className="mt-1 text-xs text-gray-500">
              Patient number is automatically taken
              from the selected patient.
            </p>
          </div>

          {/* ===================================================
              DENTIST
          ==================================================== */}
          <div>
            <label
              htmlFor="edit-dentist"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Dentist
            </label>

            <select
              id="edit-dentist"
              value={form.dentistId}
              onChange={(event) =>
                updateField(
                  "dentistId",
                  event.target.value,
                )
              }
              disabled={
                loadingOptions || saving
              }
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            >
              <option value="">
                Select dentist
              </option>

              {dentists.map((dentist) => (
                <option
                  key={dentist.id}
                  value={dentist.id}
                >
                  {getDentistName(dentist)}
                </option>
              ))}
            </select>
          </div>

          {/* ===================================================
              DATE AND TIME
          ==================================================== */}
          <div>
            <label
              htmlFor="edit-date"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Appointment Date & Time
            </label>

            <input
              id="edit-date"
              type="datetime-local"
              value={form.date}
              onChange={(event) =>
                updateField(
                  "date",
                  event.target.value,
                )
              }
              disabled={saving}
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          {/* ===================================================
              REASON
          ==================================================== */}
          <div>
            <label
              htmlFor="edit-reason"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Reason
            </label>

            <input
              id="edit-reason"
              type="text"
              value={form.reason}
              onChange={(event) =>
                updateField(
                  "reason",
                  event.target.value,
                )
              }
              disabled={saving}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              placeholder="Reason for appointment"
            />
          </div>

          {/* ===================================================
              NOTES
          ==================================================== */}
          <div>
            <label
              htmlFor="edit-notes"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Notes
            </label>

            <textarea
              id="edit-notes"
              value={form.notes}
              onChange={(event) =>
                updateField(
                  "notes",
                  event.target.value,
                )
              }
              disabled={saving}
              rows={4}
              className="w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              placeholder="Additional appointment notes..."
            />
          </div>

          {/* ===================================================
              BUTTONS
          ==================================================== */}
          <div className="flex justify-end gap-3 border-t pt-4">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving || loadingOptions
              }
              className="rounded-md bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}