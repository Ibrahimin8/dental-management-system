import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import dentalRecordApi from "../../features/dental-records/dentalRecordApi";

import DentalRecordsTable from "../../features/dental-records/DentalRecordsTable";

import type {
  DentalRecord,
  DentalRecordAppointment,
  CreateDentalRecordPayload,
  UpdateDentalRecordPayload,
} from "../../features/dental-records/dentalRecordTypes";

import patientApi from "../../features/patients/patientApi";

import type {
  Patient,
} from "../../features/patients/patientTypes";

import {
  useGetDentistsQuery,
} from "../../features/dentists/dentistApi";

import type {
  Dentist,
} from "../../features/dentists/dentistTypes";

/* ============================================================
   API
============================================================ */

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
  "http://localhost:3000/api";

/* ============================================================
   FORM TYPES
============================================================ */

interface RecordFormState {
  appointmentId: string;

  patientId: string;

  dentistId: string;

  toothNumber: string;

  examination: string;

  diagnosis: string;

  clinicalNotes: string;
}

/* ============================================================
   ERROR HELPER
============================================================ */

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

/* ============================================================
   TOKEN
============================================================ */

function getToken(): string {
  return (
    localStorage.getItem("accessToken") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

/* ============================================================
   REQUEST HEADERS
============================================================ */

function getRequestHeaders(): HeadersInit {
  const token = getToken();

  return {
    "Content-Type": "application/json",

    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
}

/* ============================================================
   PATIENT NAME
============================================================ */

function getPatientName(
  patient: Patient,
): string {
  const firstName =
    patient.user?.firstName ??
    "";

  const lastName =
    patient.user?.lastName ??
    "";

  return (
    `${firstName} ${lastName}`.trim() ||
    "Unnamed Patient"
  );
}

/* ============================================================
   DENTIST NAME
============================================================ */

function getDentistName(
  dentist: Dentist,
): string {
  const firstName =
    dentist.user?.firstName ??
    "";

  const lastName =
    dentist.user?.lastName ??
    "";

  return (
    `${firstName} ${lastName}`.trim() ||
    `Dentist #${dentist.id}`
  );
}

/* ============================================================
   APPOINTMENT PATIENT NAME
============================================================ */

function getAppointmentPatientName(
  appointment: DentalRecordAppointment,
): string {
  const firstName =
    appointment.patient?.user
      ?.firstName ??
    "";

  const lastName =
    appointment.patient?.user
      ?.lastName ??
    "";

  return (
    `${firstName} ${lastName}`.trim() ||
    `Patient #${appointment.patientId}`
  );
}

/* ============================================================
   APPOINTMENT DENTIST NAME
============================================================ */

function getAppointmentDentistName(
  appointment: DentalRecordAppointment,
): string {
  const firstName =
    appointment.dentist?.user
      ?.firstName ??
    "";

  const lastName =
    appointment.dentist?.user
      ?.lastName ??
    "";

  return (
    `${firstName} ${lastName}`.trim() ||
    `Dentist #${appointment.dentistId}`
  );
}

/* ============================================================
   DATE TIME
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
   STATUS
============================================================ */

function formatStatus(
  status?: string | null,
): string {
  if (!status) {
    return "—";
  }

  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase(),
    );
}

/* ============================================================
   EMPTY FORM
============================================================ */

const emptyForm: RecordFormState = {
  appointmentId: "",

  patientId: "",

  dentistId: "",

  toothNumber: "",

  examination: "",

  diagnosis: "",

  clinicalNotes: "",
};

/* ============================================================
   COMPONENT
============================================================ */

export default function DentalRecordsPage() {
  /* ==========================================================
     STATE
  ========================================================== */

  const [
    records,
    setRecords,
  ] = useState<DentalRecord[]>([]);

  const [
    patients,
    setPatients,
  ] = useState<Patient[]>([]);

  const [
    appointments,
    setAppointments,
  ] = useState<DentalRecordAppointment[]>(
    [],
  );

  const [
    loadingRecords,
    setLoadingRecords,
  ] = useState(true);

  const [
    loadingPatients,
    setLoadingPatients,
  ] = useState(true);

  const [
    loadingAppointments,
    setLoadingAppointments,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    deleting,
    setDeleting,
  ] = useState(false);

  const [
    pageError,
    setPageError,
  ] = useState("");

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    patientFilter,
    setPatientFilter,
  ] = useState("ALL");

  const [
    dentistFilter,
    setDentistFilter,
  ] = useState("ALL");

  const [
    showForm,
    setShowForm,
  ] = useState(false);

  const [
    editingRecord,
    setEditingRecord,
  ] = useState<DentalRecord | null>(
    null,
  );

  const [
    viewingRecord,
    setViewingRecord,
  ] = useState<DentalRecord | null>(
    null,
  );

  const [
    form,
    setForm,
  ] = useState<RecordFormState>(
    emptyForm,
  );

  const [
    formError,
    setFormError,
  ] = useState("");

  /* ==========================================================
     DENTISTS
  ========================================================== */

  const {
    data: dentistData = [],
    isLoading: dentistsLoading,
    error: dentistsError,
  } = useGetDentistsQuery();

  const dentists =
    dentistData as Dentist[];

  /* ==========================================================
     LOAD DENTAL RECORDS
  ========================================================== */

  async function loadRecords() {
    try {
      setLoadingRecords(true);
      setPageError("");

      const data =
        await dentalRecordApi.getAll();

      setRecords(data);
    } catch (error) {
      setPageError(
        getErrorMessage(
          error,
          "Failed to load dental records.",
        ),
      );
    } finally {
      setLoadingRecords(false);
    }
  }

  /* ==========================================================
     LOAD PATIENTS
  ========================================================== */

  async function loadPatients() {
    try {
      setLoadingPatients(true);

      const data =
        await patientApi.getAll();

      setPatients(data);
    } catch (error) {
      setPageError(
        getErrorMessage(
          error,
          "Failed to load patients.",
        ),
      );
    } finally {
      setLoadingPatients(false);
    }
  }

  /* ==========================================================
     LOAD APPOINTMENTS
  ========================================================== */

  async function loadAppointments() {
    try {
      setLoadingAppointments(true);

      const response = await fetch(
        `${API_BASE_URL}/appointments`,
        {
          method: "GET",
          headers: getRequestHeaders(),
        },
      );

      const text =
        await response.text();

      let data: unknown = null;

      try {
        data = text
          ? JSON.parse(text)
          : null;
      } catch {
        data = text;
      }

      if (!response.ok) {
        let message =
          `Failed to load appointments. Status ${response.status}`;

        if (
          data &&
          typeof data === "object" &&
          "message" in data
        ) {
          const apiMessage = (
            data as {
              message?: unknown;
            }
          ).message;

          if (Array.isArray(apiMessage)) {
            message =
              apiMessage.join(", ");
          } else if (
            typeof apiMessage ===
            "string"
          ) {
            message = apiMessage;
          }
        }

        throw new Error(message);
      }

      const appointmentData =
        Array.isArray(data)
          ? data
          : [];

      setAppointments(
        appointmentData as DentalRecordAppointment[],
      );
    } catch (error) {
      setPageError(
        getErrorMessage(
          error,
          "Failed to load appointments.",
        ),
      );
    } finally {
      setLoadingAppointments(false);
    }
  }

  /* ==========================================================
     INITIAL LOAD
  ========================================================== */

  useEffect(() => {
    loadRecords();
    loadPatients();
    loadAppointments();
  }, []);

  /* ==========================================================
     DENTIST ERROR
  ========================================================== */

  useEffect(() => {
    if (!dentistsError) {
      return;
    }

    setPageError(
      getErrorMessage(
        dentistsError,
        "Failed to load dentists.",
      ),
    );
  }, [dentistsError]);

  /* ==========================================================
     ACTIVE PATIENTS
  ========================================================== */

  const activePatients =
    useMemo(() => {
      return patients.filter(
        (patient) =>
          patient.isActive,
      );
    }, [patients]);

  /* ==========================================================
     AVAILABLE APPOINTMENTS
  ========================================================== */

  const availableAppointments =
    useMemo(() => {
      return [...appointments]
        .filter(
          (appointment) =>
            appointment.status !==
              "CANCELLED" &&
            appointment.status !==
              "NO_SHOW",
        )
        .sort(
          (a, b) =>
            new Date(a.date).getTime() -
            new Date(b.date).getTime(),
        );
    }, [appointments]);

  /* ==========================================================
     SELECTED APPOINTMENT
  ========================================================== */

  const selectedAppointment =
    useMemo(() => {
      if (!form.appointmentId) {
        return null;
      }

      return (
        appointments.find(
          (appointment) =>
            appointment.id ===
            Number(form.appointmentId),
        ) ?? null
      );
    }, [
      appointments,
      form.appointmentId,
    ]);

  /* ==========================================================
     FORM FIELD UPDATE
  ========================================================== */

  function updateForm(
    field: keyof RecordFormState,
    value: string,
  ) {
    setForm(
      (previous) => ({
        ...previous,
        [field]: value,
      }),
    );
  }

  /* ==========================================================
     APPOINTMENT CHANGE
  ========================================================== */

  function handleAppointmentChange(
    appointmentId: string,
  ) {
    const appointment =
      appointments.find(
        (item) =>
          item.id ===
          Number(appointmentId),
      );

    if (!appointment) {
      setForm(
        (previous) => ({
          ...previous,
          appointmentId: "",
          patientId: "",
          dentistId: "",
        }),
      );

      return;
    }

    setForm(
      (previous) => ({
        ...previous,

        appointmentId,

        patientId:
          appointment.patientId.toString(),

        dentistId:
          appointment.dentistId.toString(),
      }),
    );
  }

  /* ==========================================================
     RESET FORM
  ========================================================== */

  function resetForm() {
    setForm(emptyForm);
    setFormError("");
    setEditingRecord(null);
  }

  /* ==========================================================
     OPEN CREATE FORM
  ========================================================== */

  function handleOpenCreate() {
    resetForm();

    setSuccessMessage("");
    setPageError("");

    setShowForm(true);
  }

  /* ==========================================================
     CLOSE FORM
  ========================================================== */

  function handleCloseForm() {
    resetForm();
    setShowForm(false);
  }

  /* ==========================================================
     CREATE RECORD
  ========================================================== */

  async function handleCreate(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    /* --------------------------------------------------------
       VALIDATION
    -------------------------------------------------------- */

    if (!form.appointmentId) {
      setFormError(
        "Please select an appointment.",
      );
      return;
    }

    if (!form.patientId) {
      setFormError(
        "The selected appointment does not have a patient.",
      );
      return;
    }

    if (!form.dentistId) {
      setFormError(
        "The selected appointment does not have a dentist.",
      );
      return;
    }

    const payload: CreateDentalRecordPayload =
      {
        appointmentId:
          Number(form.appointmentId),

        patientId:
          Number(form.patientId),

        dentistId:
          Number(form.dentistId),

        toothNumber:
          form.toothNumber.trim() ||
          undefined,

        examination:
          form.examination.trim() ||
          undefined,

        diagnosis:
          form.diagnosis.trim() ||
          undefined,

        clinicalNotes:
          form.clinicalNotes.trim() ||
          undefined,
      };

    try {
      setSaving(true);

      const created =
        await dentalRecordApi.create(
          payload,
        );

      setRecords(
        (previous) => [
          created,
          ...previous,
        ],
      );

      setSuccessMessage(
        "Dental record created successfully.",
      );

      handleCloseForm();
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          "Failed to create dental record.",
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  /* ==========================================================
     OPEN EDIT
  ========================================================== */

  function handleEdit(
    record: DentalRecord,
  ) {
    setEditingRecord(record);

    setForm({
      appointmentId:
        record.appointmentId.toString(),

      patientId:
        record.patientId.toString(),

      dentistId:
        record.dentistId.toString(),

      toothNumber:
        record.toothNumber ?? "",

      examination:
        record.examination ?? "",

      diagnosis:
        record.diagnosis ?? "",

      clinicalNotes:
        record.clinicalNotes ?? "",
    });

    setFormError("");
    setPageError("");
    setSuccessMessage("");

    setShowForm(true);
  }

  /* ==========================================================
     UPDATE RECORD
  ========================================================== */

  async function handleUpdate(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!editingRecord) {
      return;
    }

    setFormError("");
    setSuccessMessage("");

    const payload: UpdateDentalRecordPayload =
      {
        toothNumber:
          form.toothNumber.trim() ||
          undefined,

        examination:
          form.examination.trim() ||
          undefined,

        diagnosis:
          form.diagnosis.trim() ||
          undefined,

        clinicalNotes:
          form.clinicalNotes.trim() ||
          undefined,
      };

    try {
      setSaving(true);

      const updated =
        await dentalRecordApi.update(
          editingRecord.id,
          payload,
        );

      setRecords(
        (previous) =>
          previous.map(
            (record) =>
              record.id ===
              editingRecord.id
                ? updated
                : record,
          ),
      );

      setSuccessMessage(
        "Dental record updated successfully.",
      );

      handleCloseForm();
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          "Failed to update dental record.",
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  /* ==========================================================
     DELETE RECORD
  ========================================================== */

  async function handleDelete(
    record: DentalRecord,
  ) {
    const patientName =
      record.patient
        ? getPatientName(
            record.patient as Patient,
          )
        : "this patient";

    const confirmed =
      window.confirm(
        `Are you sure you want to delete the dental record for ${patientName}?\n\nThis action cannot be undone.`,
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);

      setPageError("");
      setSuccessMessage("");

      await dentalRecordApi.remove(
        record.id,
      );

      setRecords(
        (previous) =>
          previous.filter(
            (item) =>
              item.id !== record.id,
          ),
      );

      setSuccessMessage(
        "Dental record deleted successfully.",
      );
    } catch (error) {
      setPageError(
        getErrorMessage(
          error,
          "Failed to delete dental record.",
        ),
      );
    } finally {
      setDeleting(false);
    }
  }

  /* ==========================================================
     FILTER RECORDS
  ========================================================== */

  const filteredRecords =
    useMemo(() => {
      const normalizedSearch =
        search
          .trim()
          .toLowerCase();

      return records.filter(
        (record) => {
          /* Patient filter */

          if (
            patientFilter !==
              "ALL" &&
            record.patientId.toString() !==
              patientFilter
          ) {
            return false;
          }

          /* Dentist filter */

          if (
            dentistFilter !==
              "ALL" &&
            record.dentistId.toString() !==
              dentistFilter
          ) {
            return false;
          }

          /* Search */

          if (!normalizedSearch) {
            return true;
          }

          const patientNumber =
            record.patient
              ?.patientNumber ??
            "";

          const patientName =
            record.patient?.user
              ? `${record.patient.user.firstName ?? ""} ${
                  record.patient.user.lastName ?? ""
                }`
              : "";

          const dentistName =
            record.dentist?.user
              ? `${record.dentist.user.firstName ?? ""} ${
                  record.dentist.user.lastName ?? ""
                }`
              : "";

          const appointmentReason =
            record.appointment?.reason ??
            "";

          const appointmentStatus =
            record.appointment?.status ??
            "";

          const searchableText = [
            record.appointmentId.toString(),

            patientNumber,

            patientName,

            dentistName,

            appointmentReason,

            appointmentStatus,

            record.toothNumber ??
              "",

            record.examination ??
              "",

            record.diagnosis ??
              "",

            record.clinicalNotes ??
              "",
          ]
            .join(" ")
            .toLowerCase();

          return searchableText.includes(
            normalizedSearch,
          );
        },
      );
    }, [
      records,
      search,
      patientFilter,
      dentistFilter,
    ]);

  /* ==========================================================
     STATISTICS
  ========================================================== */

  const totalRecords =
    records.length;

  const recordsWithDiagnosis =
    records.filter(
      (record) =>
        Boolean(
          record.diagnosis?.trim(),
        ),
    ).length;

  const recordsWithExamination =
    records.filter(
      (record) =>
        Boolean(
          record.examination?.trim(),
        ),
    ).length;

  const recordsWithTooth =
    records.filter(
      (record) =>
        Boolean(
          record.toothNumber?.trim(),
        ),
    ).length;

  /* ==========================================================
     PAGE LOADING
  ========================================================== */

  const pageLoading =
    loadingRecords ||
    loadingPatients ||
    loadingAppointments ||
    dentistsLoading;

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div className="space-y-6 p-6">
      {/* ======================================================
          PAGE HEADER
      ======================================================= */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dental Records
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage patient examinations,
            diagnoses, tooth records, and
            clinical notes.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              loadRecords();
              loadPatients();
              loadAppointments();
            }}
            disabled={pageLoading}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pageLoading
              ? "Refreshing..."
              : "Refresh"}
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            disabled={
              loadingAppointments
            }
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            + New Dental Record
          </button>
        </div>
      </div>

      {/* ======================================================
          SUCCESS
      ======================================================= */}

      {successMessage && (
        <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {/* ======================================================
          ERROR
      ======================================================= */}

      {pageError && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {pageError}
        </div>
      )}

      {/* ======================================================
          CREATE / EDIT FORM
      ======================================================= */}

      {showForm && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {editingRecord
                ? "Edit Dental Record"
                : "Create Dental Record"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {editingRecord
                ? `Update clinical information for record #${editingRecord.id}.`
                : "Select an appointment first. The patient and dentist will be populated automatically."}
            </p>
          </div>

          <form
            onSubmit={
              editingRecord
                ? handleUpdate
                : handleCreate
            }
            className="space-y-5 p-6"
          >
            {/* ==================================================
                FORM ERROR
            =================================================== */}

            {formError && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            {/* ==================================================
                APPOINTMENT
            =================================================== */}

            <div>
              <label
                htmlFor="dental-record-appointment"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Appointment
                {!editingRecord && (
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                )}
              </label>

              {editingRecord ? (
                <div className="rounded-md border border-gray-300 bg-gray-50 px-3 py-3">
                  <div className="text-sm font-semibold text-gray-900">
                    Appointment #
                    {editingRecord.appointmentId}
                  </div>

                  {editingRecord.appointment && (
                    <>
                      <div className="mt-1 text-sm text-gray-700">
                        {getAppointmentPatientName(
                          editingRecord.appointment,
                        )}
                      </div>

                      <div className="mt-1 text-xs text-gray-500">
                        {formatDateTime(
                          editingRecord
                            .appointment
                            .date,
                        )}
                      </div>
                    </>
                  )}

                  <p className="mt-2 text-xs text-gray-500">
                    The appointment cannot be
                    changed after a dental record
                    has been created.
                  </p>
                </div>
              ) : (
                <select
                  id="dental-record-appointment"
                  value={
                    form.appointmentId
                  }
                  onChange={(event) =>
                    handleAppointmentChange(
                      event.target.value,
                    )
                  }
                  disabled={
                    saving ||
                    loadingAppointments
                  }
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
                >
                  <option value="">
                    {loadingAppointments
                      ? "Loading appointments..."
                      : "Select appointment"}
                  </option>

                  {availableAppointments.map(
                    (appointment) => (
                      <option
                        key={appointment.id}
                        value={appointment.id}
                      >
                        {`#${appointment.id} — ${getAppointmentPatientName(
                          appointment,
                        )} — ${formatDateTime(
                          appointment.date,
                        )}`}
                      </option>
                    ),
                  )}
                </select>
              )}

              {!editingRecord &&
                selectedAppointment && (
                  <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                          Patient
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {getAppointmentPatientName(
                            selectedAppointment,
                          )}
                        </p>

                        <p className="text-xs text-gray-500">
                          {selectedAppointment
                            .patient
                            ?.patientNumber ??
                            "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                          Dentist
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-900">
                          Dr.{" "}
                          {getAppointmentDentistName(
                            selectedAppointment,
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                          Appointment
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {formatDateTime(
                            selectedAppointment.date,
                          )}
                        </p>

                        <p className="text-xs text-gray-500">
                          Status:{" "}
                          {formatStatus(
                            selectedAppointment.status,
                          )}
                        </p>
                      </div>
                    </div>

                    {selectedAppointment.reason && (
                      <div className="mt-3 border-t border-blue-200 pt-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                          Reason
                        </p>

                        <p className="mt-1 text-sm text-gray-700">
                          {
                            selectedAppointment.reason
                          }
                        </p>
                      </div>
                    )}
                  </div>
                )}
            </div>

            {/* ==================================================
                PATIENT
            =================================================== */}

            <div>
              <label
                htmlFor="dental-record-patient"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Patient
              </label>

              <select
                id="dental-record-patient"
                value={form.patientId}
                disabled
                className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700"
              >
                <option value="">
                  Select appointment first
                </option>

                {activePatients
                  .filter(
                    (patient) =>
                      patient.id.toString() ===
                      form.patientId,
                  )
                  .map((patient) => (
                    <option
                      key={patient.id}
                      value={patient.id}
                    >
                      {patient.patientNumber} —{" "}
                      {getPatientName(patient)}
                    </option>
                  ))}
              </select>

              <p className="mt-1 text-xs text-gray-500">
                Patient is automatically determined
                from the selected appointment.
              </p>
            </div>

            {/* ==================================================
                DENTIST
            =================================================== */}

            <div>
              <label
                htmlFor="dental-record-dentist"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Dentist
              </label>

              <select
                id="dental-record-dentist"
                value={form.dentistId}
                disabled
                className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700"
              >
                <option value="">
                  Select appointment first
                </option>

                {dentists
                  .filter(
                    (dentist) =>
                      dentist.id.toString() ===
                      form.dentistId,
                  )
                  .map((dentist) => (
                    <option
                      key={dentist.id}
                      value={dentist.id}
                    >
                      {getDentistName(dentist)}
                    </option>
                  ))}
              </select>

              <p className="mt-1 text-xs text-gray-500">
                Dentist is automatically determined
                from the selected appointment.
              </p>
            </div>

            {/* ==================================================
                TOOTH NUMBER
            =================================================== */}

            <div>
              <label
                htmlFor="dental-record-tooth"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Tooth Number
              </label>

              <input
                id="dental-record-tooth"
                type="text"
                value={
                  form.toothNumber
                }
                onChange={(event) =>
                  updateForm(
                    "toothNumber",
                    event.target.value,
                  )
                }
                disabled={saving}
                placeholder="Example: 16"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              />

              <p className="mt-1 text-xs text-gray-500">
                Enter the tooth number using your
                clinic's numbering system.
              </p>
            </div>

            {/* ==================================================
                EXAMINATION
            =================================================== */}

            <div>
              <label
                htmlFor="dental-record-examination"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Examination
              </label>

              <textarea
                id="dental-record-examination"
                value={
                  form.examination
                }
                onChange={(event) =>
                  updateForm(
                    "examination",
                    event.target.value,
                  )
                }
                disabled={saving}
                rows={4}
                placeholder="Describe the clinical examination findings..."
                className="w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            {/* ==================================================
                DIAGNOSIS
            =================================================== */}

            <div>
              <label
                htmlFor="dental-record-diagnosis"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Diagnosis
              </label>

              <textarea
                id="dental-record-diagnosis"
                value={
                  form.diagnosis
                }
                onChange={(event) =>
                  updateForm(
                    "diagnosis",
                    event.target.value,
                  )
                }
                disabled={saving}
                rows={3}
                placeholder="Enter the dental diagnosis..."
                className="w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            {/* ==================================================
                CLINICAL NOTES
            =================================================== */}

            <div>
              <label
                htmlFor="dental-record-notes"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Clinical Notes
              </label>

              <textarea
                id="dental-record-notes"
                value={
                  form.clinicalNotes
                }
                onChange={(event) =>
                  updateForm(
                    "clinicalNotes",
                    event.target.value,
                  )
                }
                disabled={saving}
                rows={5}
                placeholder="Enter additional clinical notes..."
                className="w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            {/* ==================================================
                BUTTONS
            =================================================== */}

            <div className="flex justify-end gap-3 border-t pt-4">
              <button
                type="button"
                onClick={
                  handleCloseForm
                }
                disabled={saving}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  saving ||
                  loadingPatients ||
                  loadingAppointments ||
                  dentistsLoading ||
                  (!editingRecord &&
                    !form.appointmentId)
                }
                className="rounded-md bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingRecord
                    ? "Update Record"
                    : "Create Record"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================
          STATISTICS
      ======================================================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Records
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {totalRecords}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            With Diagnosis
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {recordsWithDiagnosis}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            With Examination
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {recordsWithExamination}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Tooth Records
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {recordsWithTooth}
          </p>
        </div>
      </div>

      {/* ======================================================
          FILTERS
      ======================================================= */}

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* SEARCH */}

          <div>
            <label
              htmlFor="dental-record-search"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Search
            </label>

            <input
              id="dental-record-search"
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
              placeholder="Search patient, appointment, dentist, diagnosis..."
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* PATIENT FILTER */}

          <div>
            <label
              htmlFor="dental-record-patient-filter"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Patient
            </label>

            <select
              id="dental-record-patient-filter"
              value={patientFilter}
              onChange={(event) =>
                setPatientFilter(
                  event.target.value,
                )
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">
                All Patients
              </option>

              {patients.map(
                (patient) => (
                  <option
                    key={patient.id}
                    value={patient.id}
                  >
                    {patient.patientNumber} —{" "}
                    {getPatientName(patient)}
                  </option>
                ),
              )}
            </select>
          </div>

          {/* DENTIST FILTER */}

          <div>
            <label
              htmlFor="dental-record-dentist-filter"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Dentist
            </label>

            <select
              id="dental-record-dentist-filter"
              value={dentistFilter}
              onChange={(event) =>
                setDentistFilter(
                  event.target.value,
                )
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">
                All Dentists
              </option>

              {dentists.map(
                (dentist) => (
                  <option
                    key={dentist.id}
                    value={dentist.id}
                  >
                    {getDentistName(dentist)}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>
      </div>

      {/* ======================================================
          TABLE
      ======================================================= */}

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Dental Record List
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Showing{" "}
              {filteredRecords.length}{" "}
              of{" "}
              {records.length}{" "}
              records
            </p>
          </div>
        </div>

        <div className="p-4">
          {loadingRecords ? (
            <div className="flex min-h-[250px] items-center justify-center">
              <div className="text-sm text-gray-500">
                Loading dental records...
              </div>
            </div>
          ) : (
            <DentalRecordsTable
              records={
                filteredRecords
              }
              onView={(record) =>
                setViewingRecord(
                  record,
                )
              }
              onEdit={
                handleEdit
              }
              onDelete={
                handleDelete
              }
            />
          )}
        </div>
      </div>

      {/* ======================================================
          VIEW MODAL
      ======================================================= */}

      {viewingRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-dental-record-title"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
            {/* HEADER */}

            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2
                  id="view-dental-record-title"
                  className="text-xl font-semibold text-gray-900"
                >
                  Dental Record #
                  {
                    viewingRecord.id
                  }
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Created{" "}
                  {formatDateTime(
                    viewingRecord.createdAt,
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setViewingRecord(
                    null,
                  )
                }
                className="rounded-md p-2 text-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {/* CONTENT */}

            <div className="space-y-6 p-6">
              {/* APPOINTMENT */}

              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Linked Appointment
                </p>

                <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Appointment #
                      {
                        viewingRecord.appointmentId
                      }
                    </p>

                    <p className="mt-1 text-sm text-gray-700">
                      {formatDateTime(
                        viewingRecord
                          .appointment
                          ?.date,
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status
                    </p>

                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {formatStatus(
                        viewingRecord
                          .appointment
                          ?.status,
                      )}
                    </p>
                  </div>
                </div>

                {viewingRecord
                  .appointment
                  ?.reason && (
                  <div className="mt-3 border-t border-blue-200 pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Appointment Reason
                    </p>

                    <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                      {
                        viewingRecord
                          .appointment
                          .reason
                      }
                    </p>
                  </div>
                )}
              </div>

              {/* PATIENT / DENTIST */}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border bg-gray-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Patient
                  </p>

                  <p className="mt-2 text-base font-semibold text-gray-900">
                    {viewingRecord.patient
                      ? getPatientName(
                          viewingRecord.patient as Patient,
                        )
                      : "Unknown Patient"}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    {viewingRecord.patient
                      ?.patientNumber ??
                      "—"}
                  </p>
                </div>

                <div className="rounded-lg border bg-gray-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Dentist
                  </p>

                  <p className="mt-2 text-base font-semibold text-gray-900">
                    {viewingRecord.dentist
                      ? getDentistName(
                          viewingRecord.dentist as Dentist,
                        )
                      : "Unknown Dentist"}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Dentist ID:{" "}
                    {
                      viewingRecord.dentistId
                    }
                  </p>
                </div>
              </div>

              {/* TOOTH */}

              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-900">
                  Tooth Number
                </h3>

                <div className="rounded-lg border bg-white p-4 text-sm text-gray-700">
                  {
                    viewingRecord.toothNumber ||
                    "No tooth number recorded."
                  }
                </div>
              </div>

              {/* EXAMINATION */}

              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-900">
                  Examination
                </h3>

                <div className="whitespace-pre-wrap rounded-lg border bg-white p-4 text-sm leading-6 text-gray-700">
                  {
                    viewingRecord.examination ||
                    "No examination recorded."
                  }
                </div>
              </div>

              {/* DIAGNOSIS */}

              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-900">
                  Diagnosis
                </h3>

                <div className="whitespace-pre-wrap rounded-lg border bg-white p-4 text-sm leading-6 text-gray-700">
                  {
                    viewingRecord.diagnosis ||
                    "No diagnosis recorded."
                  }
                </div>
              </div>

              {/* CLINICAL NOTES */}

              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-900">
                  Clinical Notes
                </h3>

                <div className="whitespace-pre-wrap rounded-lg border bg-white p-4 text-sm leading-6 text-gray-700">
                  {
                    viewingRecord
                      .clinicalNotes ||
                    "No clinical notes recorded."
                  }
                </div>
              </div>

              {/* TREATMENTS */}

              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-900">
                  Treatments
                </h3>

                <div className="rounded-lg border bg-gray-50 p-4 text-sm text-gray-600">
                  {viewingRecord.treatments &&
                  viewingRecord
                    .treatments.length >
                    0 ? (
                    <p>
                      {
                        viewingRecord
                          .treatments
                          .length
                      }{" "}
                      treatment
                      {viewingRecord
                        .treatments
                        .length !== 1
                        ? "s"
                        : ""}{" "}
                      associated with
                      this dental
                      record.
                    </p>
                  ) : (
                    <p>
                      No treatments are
                      associated with
                      this record yet.
                    </p>
                  )}
                </div>
              </div>

              {/* DIAGNOSES */}

              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-900">
                  Structured Diagnoses
                </h3>

                <div className="rounded-lg border bg-gray-50 p-4 text-sm text-gray-600">
                  {viewingRecord
                    .diagnoses &&
                  viewingRecord
                    .diagnoses.length >
                    0 ? (
                    <p>
                      {
                        viewingRecord
                          .diagnoses
                          .length
                      }{" "}
                      structured diagnosis
                      {
                        viewingRecord
                          .diagnoses
                          .length !== 1
                          ? "es"
                          : ""
                      }{" "}
                      associated with
                      this record.
                    </p>
                  ) : (
                    <p>
                      No structured
                      diagnoses are
                      associated with
                      this record yet.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* FOOTER */}

            <div className="flex justify-end gap-3 border-t px-6 py-4">
              <button
                type="button"
                onClick={() => {
                  setViewingRecord(
                    null,
                  );

                  handleEdit(
                    viewingRecord,
                  );
                }}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Edit Record
              </button>

              <button
                type="button"
                onClick={() =>
                  setViewingRecord(
                    null,
                  )
                }
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          DELETE LOADING
      ======================================================= */}

      {deleting && (
        <div className="pointer-events-none fixed bottom-6 right-6 z-[60] rounded-lg bg-gray-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
          Deleting dental record...
        </div>
      )}
    </div>
  );
}