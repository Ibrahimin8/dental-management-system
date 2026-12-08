import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import appointmentApi from "../../features/appointments/appointmentApi";

import type {
  Appointment,
} from "../../features/appointments/appointmentTypes";

import dentalRecordApi from "../../features/dental-records/dentalRecordApi";

import type {
  DentalRecord,
} from "../../features/dental-records/dentalRecordTypes";

import {
  useCreateDiagnosisMutation,
} from "../../features/diagnoses/diagnosisApi";

import type {
  CreateDiagnosisPayload,
} from "../../features/diagnoses/diagnosisTypes";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function DiagnosisCreatePage() {
  const navigate = useNavigate();

  const [
    createDiagnosis,
    {
      isLoading: isCreating,
    },
  ] = useCreateDiagnosisMutation();

  const [
    appointments,
    setAppointments,
  ] = useState<Appointment[]>([]);

  const [
    appointmentsLoading,
    setAppointmentsLoading,
  ] = useState(true);

  const [
    appointmentId,
    setAppointmentId,
  ] = useState("");

  const [
    dentalRecords,
    setDentalRecords,
  ] = useState<DentalRecord[]>([]);

  const [
    recordsLoading,
    setRecordsLoading,
  ] = useState(false);

  const [
    dentalRecordId,
    setDentalRecordId,
  ] = useState("");

  const [code, setCode] =
    useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [notes, setNotes] =
    useState("");

  const [error, setError] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    const loadAppointments =
      async () => {
        try {
          setAppointmentsLoading(true);
          setError("");

          const result =
            await appointmentApi.getAll();

          if (!cancelled) {
            setAppointments(result);
          }
        } catch (err) {
          if (!cancelled) {
            setError(
              getApiErrorMessage(
                err,
                "Failed to load appointments.",
              ),
            );
          }
        } finally {
          if (!cancelled) {
            setAppointmentsLoading(false);
          }
        }
      };

    loadAppointments();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedAppointment =
    useMemo<Appointment | null>(() => {
      if (!appointmentId) {
        return null;
      }

      return (
        appointments.find(
          (appointment) =>
            appointment.id ===
            Number(appointmentId),
        ) ?? null
      );
    }, [
      appointmentId,
      appointments,
    ]);

  /*
   * Load dental records once an appointment
   * is selected, scoped down to records that
   * actually belong to that appointment.
   * dentalRecordApi has no getByAppointment,
   * so we fetch by patient and filter -- the
   * backend enforces the same appointment
   * match on create anyway.
   */
  useEffect(() => {
    setDentalRecordId("");

    if (!selectedAppointment) {
      setDentalRecords([]);
      return;
    }

    let cancelled = false;

    const loadRecords =
      async () => {
        try {
          setRecordsLoading(true);
          setError("");

          const records =
            await dentalRecordApi.getByPatient(
              selectedAppointment.patientId,
            );

          if (!cancelled) {
            setDentalRecords(
              records.filter(
                (record) =>
                  record.appointmentId ===
                  selectedAppointment.id,
              ),
            );
          }
        } catch (err) {
          if (!cancelled) {
            setError(
              getApiErrorMessage(
                err,
                "Failed to load dental records.",
              ),
            );
          }
        } finally {
          if (!cancelled) {
            setRecordsLoading(false);
          }
        }
      };

    loadRecords();

    return () => {
      cancelled = true;
    };
  }, [selectedAppointment]);

  const getAppointmentLabel = (
    appointment: Appointment,
  ) => {
    const patientName =
      appointment.patient?.user
        ? `${appointment.patient.user.firstName} ${appointment.patient.user.lastName}`
        : `Patient #${appointment.patientId}`;

    const date = new Date(
      appointment.date,
    ).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

    return `${date} â€” ${patientName}`;
  };

  const handleSubmit = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    setError("");

    if (!selectedAppointment) {
      setError(
        "Please select an appointment.",
      );
      return;
    }

    if (!code.trim()) {
      setError(
        "Please enter a diagnosis code.",
      );
      return;
    }

    if (!description.trim()) {
      setError(
        "Please enter a diagnosis description.",
      );
      return;
    }

    const payload: CreateDiagnosisPayload =
      {
        appointmentId:
          selectedAppointment.id,

        patientId:
          selectedAppointment.patientId,

        ...(dentalRecordId
          ? {
              dentalRecordId:
                Number(
                  dentalRecordId,
                ),
            }
          : {}),

        code: code.trim(),

        description:
          description.trim(),

        ...(notes.trim()
          ? {
              notes: notes.trim(),
            }
          : {}),
      };

    try {
      const result =
        await createDiagnosis(
          payload,
        ).unwrap();

      navigate(
        `/diagnoses/${result.id}`,
      );
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Failed to create diagnosis.",
        ),
      );
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <Link
          to="/diagnoses"
          className="text-sm text-blue-600 hover:underline"
        >
          â† Diagnoses
        </Link>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          Create Diagnosis
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Record a diagnosis for a
          specific appointment.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border bg-white p-6 shadow-sm"
      >
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="appointment"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Appointment
          </label>

          <select
            id="appointment"
            value={appointmentId}
            onChange={(event) =>
              setAppointmentId(
                event.target.value,
              )
            }
            disabled={
              appointmentsLoading
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
            required
          >
            <option value="">
              {appointmentsLoading
                ? "Loading appointments..."
                : "Select appointment"}
            </option>

            {appointments.map(
              (appointment) => (
                <option
                  key={appointment.id}
                  value={appointment.id}
                >
                  {getAppointmentLabel(
                    appointment,
                  )}
                </option>
              ),
            )}
          </select>

          <p className="mt-1 text-xs text-gray-500">
            The diagnosis will be linked
            to this appointment's patient
            and dentist.
          </p>
        </div>

        <div>
          <label
            htmlFor="dentalRecord"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Dental Record
          </label>

          <select
            id="dentalRecord"
            value={dentalRecordId}
            onChange={(event) =>
              setDentalRecordId(
                event.target.value,
              )
            }
            disabled={
              !selectedAppointment ||
              recordsLoading
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="">
              {!selectedAppointment
                ? "Select appointment first"
                : recordsLoading
                  ? "Loading dental records..."
                  : dentalRecords.length ===
                      0
                    ? "No dental records for this appointment"
                    : "No dental record"}
            </option>

            {dentalRecords.map(
              (record) => (
                <option
                  key={record.id}
                  value={record.id}
                >
                  Record #{record.id}
                  {record.toothNumber
                    ? ` â€” Tooth ${record.toothNumber}`
                    : ""}
                </option>
              ),
            )}
          </select>

          <p className="mt-1 text-xs text-gray-500">
            Optional. Only dental records
            from the selected appointment
            are shown.
          </p>
        </div>

        <div>
          <label
            htmlFor="code"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Diagnosis Code
          </label>

          <input
            id="code"
            type="text"
            value={code}
            onChange={(event) =>
              setCode(
                event.target.value,
              )
            }
            placeholder="e.g. K02.1"
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
            required
          />
        </div>

        <div>
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Description
          </label>

          <textarea
            id="description"
            value={description}
            onChange={(event) =>
              setDescription(
                event.target.value,
              )
            }
            rows={3}
            placeholder="e.g. Dental caries of dentin on tooth #14"
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
            required
          />
        </div>

        <div>
          <label
            htmlFor="notes"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Notes
          </label>

          <textarea
            id="notes"
            value={notes}
            onChange={(event) =>
              setNotes(
                event.target.value,
              )
            }
            rows={3}
            placeholder="Clinical notes or treatment recommendations..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div className="flex justify-end gap-3 border-t pt-6">
          <Link
            to="/diagnoses"
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              isCreating ||
              appointmentsLoading
            }
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCreating
              ? "Creating..."
              : "Create Diagnosis"}
          </button>
        </div>
      </form>
    </div>
  );
}