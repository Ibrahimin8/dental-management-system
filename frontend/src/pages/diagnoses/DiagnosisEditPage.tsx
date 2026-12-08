import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useState,
  useEffect,
  type FormEvent,
} from "react";

import dentalRecordApi from "../../features/dental-records/dentalRecordApi";

import type {
  DentalRecord,
} from "../../features/dental-records/dentalRecordTypes";

import {
  useGetDiagnosisQuery,
  useUpdateDiagnosisMutation,
} from "../../features/diagnoses/diagnosisApi";

import type {
  UpdateDiagnosisPayload,
} from "../../features/diagnoses/diagnosisTypes";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function DiagnosisEditPage() {
  const { id } = useParams();

  const diagnosisId = Number(id);

  const navigate = useNavigate();

  const {
    data: diagnosis,
    isLoading: diagnosisLoading,
    isError,
    error: diagnosisError,
  } = useGetDiagnosisQuery(
    diagnosisId,
    {
      skip:
        !Number.isInteger(
          diagnosisId,
        ) ||
        diagnosisId <= 0,
    },
  );

  const [
    updateDiagnosis,
    {
      isLoading: isUpdating,
    },
  ] = useUpdateDiagnosisMutation();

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
    if (!diagnosis) {
      return;
    }

    setDentalRecordId(
      diagnosis.dentalRecordId
        ? String(
            diagnosis.dentalRecordId,
          )
        : "",
    );

    setCode(diagnosis.code);

    setDescription(
      diagnosis.description,
    );

    setNotes(
      diagnosis.notes || "",
    );
  }, [diagnosis]);

  /*
   * Load dental records scoped to this
   * diagnosis's appointment, same
   * filter-by-patient-then-appointmentId
   * approach as the create page, since
   * dentalRecordApi has no
   * getByAppointment.
   */
  useEffect(() => {
    if (!diagnosis) {
      return;
    }

    let cancelled = false;

    const loadRecords =
      async () => {
        try {
          setRecordsLoading(true);

          const records =
            await dentalRecordApi.getByPatient(
              diagnosis.patientId,
            );

          if (!cancelled) {
            setDentalRecords(
              records.filter(
                (record) =>
                  record.appointmentId ===
                  diagnosis.appointmentId,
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
  }, [diagnosis]);

  const handleSubmit = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    if (!diagnosis) {
      return;
    }

    setError("");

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

    const payload: UpdateDiagnosisPayload =
      {
        dentalRecordId:
          dentalRecordId
            ? Number(dentalRecordId)
            : undefined,

        code: code.trim(),

        description:
          description.trim(),

        notes: notes.trim(),
      };

    try {
      await updateDiagnosis({
        id: diagnosis.id,
        body: payload,
        patientId:
          diagnosis.patientId,
      }).unwrap();

      navigate(
        `/diagnoses/${diagnosis.id}`,
      );
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Failed to update diagnosis.",
        ),
      );
    }
  };

  if (diagnosisLoading) {
    return (
      <div className="p-6">
        Loading diagnosis...
      </div>
    );
  }

  if (isError || !diagnosis) {
    return (
      <div className="p-6">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {getApiErrorMessage(
            diagnosisError,
            "Diagnosis not found.",
          )}
        </div>

        <Link
          to="/diagnoses"
          className="mt-4 inline-block text-sm text-blue-600 hover:underline"
        >
          ← Back to Diagnoses
        </Link>
      </div>
    );
  }

  const patientName =
    diagnosis.patient?.user
      ? `${diagnosis.patient.user.firstName} ${diagnosis.patient.user.lastName}`
      : `Patient #${diagnosis.patientId}`;

  const appointmentDate =
    diagnosis.appointment?.date
      ? new Date(
          diagnosis.appointment.date,
        ).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : `#${diagnosis.appointmentId}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <Link
          to={`/diagnoses/${diagnosis.id}`}
          className="text-sm text-blue-600 hover:underline"
        >
          ← Diagnosis
        </Link>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          Edit Diagnosis
        </h1>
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
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Appointment
          </label>

          <div className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-gray-700">
            {appointmentDate} —{" "}
            {patientName}
          </div>

          <p className="mt-1 text-xs text-gray-500">
            The appointment and patient a
            diagnosis is linked to cannot
            be changed after creation.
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
            disabled={recordsLoading}
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="">
              {recordsLoading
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
                    ? ` — Tooth ${record.toothNumber}`
                    : ""}
                </option>
              ),
            )}
          </select>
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
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div className="flex justify-end gap-3 border-t pt-6">
          <Link
            to={`/diagnoses/${diagnosis.id}`}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isUpdating}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating
              ? "Saving..."
              : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
