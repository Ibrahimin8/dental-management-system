import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import appointmentApi from "../../features/appointments/appointmentApi";

import type {
  Appointment,
  AppointmentStatus,
  CreateAppointmentPayload,
  UpdateAppointmentPayload,
} from "../../features/appointments/appointmentTypes";

import AppointmentTable from "../../features/appointments/AppointmentTable";

import EditAppointmentModal from "../../features/appointments/EditAppointmentModal";

import patientApi from "../../features/patients/patientApi";

import type {
  Patient,
} from "../../features/patients/patientTypes";

import type {
  Dentist,
} from "../../features/dentists/dentistTypes";

import {
  useGetDentistsQuery,
} from "../../features/dentists/dentistApi";

interface CreateFormState {
  patientNumber: string;
  dentistId: string;
  date: string;
  reason: string;
  notes: string;
}

/**
 * Convert Date to datetime-local value.
 */
function getMinDateTime(): string {
  const now = new Date();

  const offset =
    now.getTimezoneOffset() * 60000;

  return new Date(
    now.getTime() - offset,
  )
    .toISOString()
    .slice(0, 16);
}

/**
 * Safely extract API error message.
 */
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

/**
 * Get patient's full name.
 */
function getPatientName(
  patient: Patient,
): string {
  const firstName =
    patient.user?.firstName ?? "";

  const lastName =
    patient.user?.lastName ?? "";

  return (
    `${firstName} ${lastName}`.trim() ||
    "Unnamed Patient"
  );
}

/**
 * Get dentist's full name.
 */
function getDentistName(
  dentist: Dentist,
): string {
  const firstName =
    dentist.user?.firstName ?? "";

  const lastName =
    dentist.user?.lastName ?? "";

  return (
    `${firstName} ${lastName}`.trim() ||
    `Dentist #${dentist.id}`
  );
}

export default function AppointmentsPage() {
  /* ============================================================
     STATE
  ============================================================ */

  const [
    appointments,
    setAppointments,
  ] = useState<Appointment[]>([]);

  const [
    patients,
    setPatients,
  ] = useState<Patient[]>([]);

  const [
    loadingAppointments,
    setLoadingAppointments,
  ] = useState(true);

  const [
    loadingPatients,
    setLoadingPatients,
  ] = useState(true);

  const [
    createLoading,
    setCreateLoading,
  ] = useState(false);

  const [
    pageError,
    setPageError,
  ] = useState("");

  const [
    createError,
    setCreateError,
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
    statusFilter,
    setStatusFilter,
  ] = useState<
    AppointmentStatus | "ALL"
  >("ALL");

  const [
    showCreateForm,
    setShowCreateForm,
  ] = useState(false);

  const [
    editingAppointment,
    setEditingAppointment,
  ] = useState<Appointment | null>(
    null,
  );

  const [
    createForm,
    setCreateForm,
  ] = useState<CreateFormState>({
    patientNumber: "",
    dentistId: "",
    date: "",
    reason: "",
    notes: "",
  });

  /* ============================================================
     DENTISTS
     
     IMPORTANT:
     dentistApi is RTK Query.
     We MUST use useGetDentistsQuery().
  ============================================================ */

  const {
    data: dentistData = [],
    isLoading: dentistsLoading,
    error: dentistsError,
    refetch: refetchDentists,
  } = useGetDentistsQuery();

  const dentists = useMemo(
    () => (dentistData as Dentist[]).filter(
      (dentist) =>
        dentist.user?.role === "DENTIST" &&
        dentist.user?.isActive === true,
    ),
    [dentistData],
  );

  /* ============================================================
     LOAD APPOINTMENTS
  ============================================================ */

  async function loadAppointments() {
    try {
      setLoadingAppointments(true);
      setPageError("");

      const data =
        await appointmentApi.getAll();

      setAppointments(data);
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

  /* ============================================================
     LOAD PATIENTS
  ============================================================ */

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

  /* ============================================================
     INITIAL LOAD
  ============================================================ */

  useEffect(() => {
    loadAppointments();
    loadPatients();
  }, []);

  /* ============================================================
     HANDLE DENTIST ERROR
  ============================================================ */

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

  /* ============================================================
     ACTIVE PATIENTS
  ============================================================ */

  const activePatients =
    useMemo(() => {
      return patients.filter(
        (patient) =>
          patient.isActive,
      );
    }, [patients]);

  /* ============================================================
     PATIENTS FOR EDITING
     
     If the appointment currently belongs to an inactive
     patient, keep that patient available in the edit dropdown.
  ============================================================ */

  const patientsForEdit =
    useMemo(() => {
      if (!editingAppointment) {
        return activePatients;
      }

      const currentPatientNumber =
        editingAppointment.patient
          ?.patientNumber;

      if (!currentPatientNumber) {
        return activePatients;
      }

      const currentPatient =
        patients.find(
          (patient) =>
            patient.patientNumber ===
            currentPatientNumber,
        );

      if (
        !currentPatient ||
        currentPatient.isActive
      ) {
        return activePatients;
      }

      return [
        currentPatient,
        ...activePatients,
      ];
    }, [
      activePatients,
      editingAppointment,
      patients,
    ]);

  /* ============================================================
     FILTER APPOINTMENTS
  ============================================================ */

  const filteredAppointments =
    useMemo(() => {
      const normalizedSearch =
        search.trim().toLowerCase();

      return appointments.filter(
        (appointment) => {
          /**
           * Status filter.
           */
          if (
            statusFilter !== "ALL" &&
            appointment.status !==
              statusFilter
          ) {
            return false;
          }

          /**
           * Search.
           */
          if (!normalizedSearch) {
            return true;
          }

          const patientNumber =
            appointment.patient
              ?.patientNumber ?? "";

          const patientName =
            appointment.patient
              ?.user
              ? `${appointment.patient.user.firstName ?? ""} ${
                  appointment.patient.user.lastName ?? ""
                }`.trim()
              : "";

          const dentistName =
            appointment.dentist
              ?.user
              ? `${appointment.dentist.user.firstName ?? ""} ${
                  appointment.dentist.user.lastName ?? ""
                }`.trim()
              : "";

          const reason =
            appointment.reason ?? "";

          const notes =
            appointment.notes ?? "";

          const searchableText =
            [
              patientNumber,
              patientName,
              dentistName,
              reason,
              notes,
              appointment.status,
            ]
              .join(" ")
              .toLowerCase();

          return searchableText.includes(
            normalizedSearch,
          );
        },
      );
    }, [
      appointments,
      search,
      statusFilter,
    ]);

  /* ============================================================
     FORM FIELD UPDATE
  ============================================================ */

  function updateCreateField(
    field: keyof CreateFormState,
    value: string,
  ) {
    setCreateForm(
      (previous) => ({
        ...previous,
        [field]: value,
      }),
    );
  }

  /* ============================================================
     RESET CREATE FORM
  ============================================================ */

  function resetCreateForm() {
    setCreateForm({
      patientNumber: "",
      dentistId: "",
      date: "",
      reason: "",
      notes: "",
    });

    setCreateError("");
  }

  /* ============================================================
     CREATE APPOINTMENT
  ============================================================ */

  async function handleCreateAppointment(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setCreateError("");
    setSuccessMessage("");

    /**
     * Validate patient.
     */
    if (!createForm.patientNumber) {
      setCreateError(
        "Please select a patient.",
      );
      return;
    }

    /**
     * Validate dentist.
     */
    if (!createForm.dentistId) {
      setCreateError(
        "Please select a dentist.",
      );
      return;
    }

    /**
     * Validate date.
     */
    if (!createForm.date) {
      setCreateError(
        "Please select the appointment date and time.",
      );
      return;
    }

    const selectedDate =
      new Date(createForm.date);

    if (
      Number.isNaN(
        selectedDate.getTime(),
      )
    ) {
      setCreateError(
        "Invalid appointment date.",
      );
      return;
    }

    /**
     * Do not allow appointments in the past.
     */
    if (
      selectedDate.getTime() <
      Date.now()
    ) {
      setCreateError(
        "Appointment date and time cannot be in the past.",
      );
      return;
    }

    /**
     * Build backend payload.
     */
    const payload: CreateAppointmentPayload =
      {
        patientNumber:
          createForm.patientNumber,

        dentistId:
          Number(createForm.dentistId),

        date:
          selectedDate.toISOString(),

        reason:
          createForm.reason.trim() ||
          undefined,

        notes:
          createForm.notes.trim() ||
          undefined,
      };

    try {
      setCreateLoading(true);

      const created =
        await appointmentApi.create(
          payload,
        );

      /**
       * Add newly created appointment
       * to the top of the table.
       */
      setAppointments(
        (previous) => [
          created,
          ...previous,
        ],
      );

      resetCreateForm();

      setShowCreateForm(false);

      setSuccessMessage(
        "Appointment created successfully.",
      );
    } catch (error) {
      setCreateError(
        getErrorMessage(
          error,
          "Failed to create appointment.",
        ),
      );
    } finally {
      setCreateLoading(false);
    }
  }

  /* ============================================================
     UPDATE APPOINTMENT
  ============================================================ */

  async function handleUpdateAppointment(
    id: number,
    payload: UpdateAppointmentPayload,
  ) {
    setPageError("");
    setSuccessMessage("");

    try {
      const updated =
        await appointmentApi.update(
          id,
          payload,
        );

      /**
       * Replace updated appointment
       * inside local state.
       */
      setAppointments(
        (previous) =>
          previous.map(
            (appointment) =>
              appointment.id === id
                ? updated
                : appointment,
          ),
      );

      setSuccessMessage(
        "Appointment updated successfully.",
      );
    } catch (error) {
      const message =
        getErrorMessage(
          error,
          "Failed to update appointment.",
        );

      setPageError(message);

      throw error;
    }
  }

  /* ============================================================
     UPDATE APPOINTMENT STATUS
  ============================================================ */

  async function handleStatusChange(
  appointment: Appointment,
  status: AppointmentStatus,
) {
  setPageError("");
  setSuccessMessage("");

  try {
    const updated =
      await appointmentApi.updateStatus(
        appointment.id,
        { status },
      );

    setAppointments(
      (previous) =>
        previous.map(
          (item) =>
            item.id === appointment.id
              ? updated
              : item,
        ),
    );

    setSuccessMessage(
      `Appointment status changed to ${status}.`,
    );
  } catch (error) {
    setPageError(
      getErrorMessage(
        error,
        "Failed to update appointment status.",
      ),
    );
  }
}
  /* ============================================================
     OPEN EDIT MODAL
  ============================================================ */

  function handleEdit(
    appointment: Appointment,
  ) {
    setPageError("");
    setSuccessMessage("");

    setEditingAppointment(
      appointment,
    );
  }

  /* ============================================================
     CLOSE EDIT MODAL
  ============================================================ */

  function handleCloseEdit() {
    setEditingAppointment(null);
  }

  /* ============================================================
     REFRESH
  ============================================================ */

  async function handleRefresh() {
    setSuccessMessage("");

    await Promise.all([
      loadAppointments(),
      loadPatients(),
      refetchDentists(),
    ]);
  }

  /* ============================================================
     LOADING
  ============================================================ */

  const pageLoading =
    loadingAppointments ||
    loadingPatients ||
    dentistsLoading;

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <div className="space-y-6 p-6">

      {/* ======================================================
          PAGE HEADER
      ======================================================= */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Appointments
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage patient appointments,
            dentists, schedules, and statuses.
          </p>
        </div>

        <div className="flex gap-2">

          <button
            type="button"
            onClick={handleRefresh}
            disabled={pageLoading}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pageLoading
              ? "Refreshing..."
              : "Refresh"}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowCreateForm(
                (previous) =>
                  !previous,
              );

              setCreateError("");
            }}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            {showCreateForm
              ? "Close Form"
              : "+ New Appointment"}
          </button>

        </div>
      </div>

      {/* ======================================================
          SUCCESS MESSAGE
      ======================================================= */}
      {successMessage && (
        <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {/* ======================================================
          ERROR MESSAGE
      ======================================================= */}
      {pageError && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {pageError}
        </div>
      )}

      {/* ======================================================
          CREATE FORM
      ======================================================= */}
      {showCreateForm && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">

          <div className="border-b px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Create Appointment
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select a patient and dentist and
              schedule the appointment.
            </p>
          </div>

          <form
            onSubmit={
              handleCreateAppointment
            }
            className="space-y-5 p-6"
          >

            {/* CREATE ERROR */}
            {createError && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {createError}
              </div>
            )}

            {/* ==================================================
                PATIENT
            =================================================== */}
            <div>
              <label
                htmlFor="create-patient"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Patient
              </label>

              <select
                id="create-patient"
                value={
                  createForm.patientNumber
                }
                onChange={(event) =>
                  updateCreateField(
                    "patientNumber",
                    event.target.value,
                  )
                }
                disabled={
                  loadingPatients ||
                  createLoading
                }
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="">
                  Select patient
                </option>

                {activePatients.map(
                  (patient) => (
                    <option
                      key={patient.id}
                      value={
                        patient.patientNumber
                      }
                    >
                      {
                        patient.patientNumber
                      }{" "}
                      —{" "}
                      {getPatientName(
                        patient,
                      )}
                    </option>
                  ),
                )}
              </select>

              <p className="mt-1 text-xs text-gray-500">
                Patient number is generated
                automatically by the system.
              </p>
            </div>

            {/* ==================================================
                DENTIST
            =================================================== */}
            <div>
              <label
                htmlFor="create-dentist"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Dentist
              </label>

              <select
                id="create-dentist"
                value={
                  createForm.dentistId
                }
                onChange={(event) =>
                  updateCreateField(
                    "dentistId",
                    event.target.value,
                  )
                }
                disabled={
                  dentistsLoading ||
                  createLoading
                }
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="">
                  Select dentist
                </option>

                {dentists.map(
                  (dentist) => (
                    <option
                      key={dentist.id}
                      value={dentist.id}
                    >
                      {getDentistName(
                        dentist,
                      )}
                    </option>
                  ),
                )}
              </select>

              {dentists.length === 0 &&
                !dentistsLoading && (
                  <p className="mt-1 text-xs text-red-600">
                    No dentists are
                    available.
                  </p>
                )}
            </div>

            {/* ==================================================
                DATE
            =================================================== */}
            <div>
              <label
                htmlFor="create-date"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Appointment Date & Time
              </label>

              <input
                id="create-date"
                type="datetime-local"
                min={getMinDateTime()}
                value={createForm.date}
                onChange={(event) =>
                  updateCreateField(
                    "date",
                    event.target.value,
                  )
                }
                disabled={createLoading}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            {/* ==================================================
                REASON
            =================================================== */}
            <div>
              <label
                htmlFor="create-reason"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Reason
              </label>

              <input
                id="create-reason"
                type="text"
                value={
                  createForm.reason
                }
                onChange={(event) =>
                  updateCreateField(
                    "reason",
                    event.target.value,
                  )
                }
                disabled={createLoading}
                placeholder="Reason for appointment"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            {/* ==================================================
                NOTES
            =================================================== */}
            <div>
              <label
                htmlFor="create-notes"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Notes
              </label>

              <textarea
                id="create-notes"
                value={
                  createForm.notes
                }
                onChange={(event) =>
                  updateCreateField(
                    "notes",
                    event.target.value,
                  )
                }
                disabled={createLoading}
                rows={4}
                placeholder="Additional appointment notes..."
                className="w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            {/* ==================================================
                FORM BUTTONS
            =================================================== */}
            <div className="flex justify-end gap-3 border-t pt-4">

              <button
                type="button"
                onClick={() => {
                  resetCreateForm();
                  setShowCreateForm(
                    false,
                  );
                }}
                disabled={createLoading}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  createLoading ||
                  loadingPatients ||
                  dentistsLoading
                }
                className="rounded-md bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createLoading
                  ? "Creating..."
                  : "Create Appointment"}
              </button>

            </div>
          </form>
        </div>
      )}

      {/* ======================================================
          FILTERS
      ======================================================= */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

          {/* SEARCH */}
          <div className="md:col-span-2">
            <label
              htmlFor="appointment-search"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Search
            </label>

            <input
              id="appointment-search"
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
              placeholder="Search patient, dentist, reason, notes..."
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* STATUS */}
          <div>
            <label
              htmlFor="status-filter"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Status
            </label>

            <select
              id="status-filter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as
                    | AppointmentStatus
                    | "ALL",
                )
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">
                All Statuses
              </option>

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

        </div>
      </div>

      {/* ======================================================
          SUMMARY
      ======================================================= */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Appointments
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {appointments.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Scheduled
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {
              appointments.filter(
                (appointment) =>
                  appointment.status ===
                  "SCHEDULED",
              ).length
            }
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Confirmed
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {
              appointments.filter(
                (appointment) =>
                  appointment.status ===
                  "CONFIRMED",
              ).length
            }
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Completed
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {
              appointments.filter(
                (appointment) =>
                  appointment.status ===
                  "COMPLETED",
              ).length
            }
          </p>
        </div>

      </div>

      {/* ======================================================
          APPOINTMENT TABLE
      ======================================================= */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">

        <div className="border-b px-6 py-4">
          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Appointment List
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Showing{" "}
                {
                  filteredAppointments.length
                }{" "}
                of{" "}
                {appointments.length}{" "}
                appointments
              </p>
            </div>

          </div>
        </div>

        <div className="p-4">

          {loadingAppointments ? (
            <div className="flex min-h-[200px] items-center justify-center">
              <div className="text-sm text-gray-500">
                Loading appointments...
              </div>
            </div>
          ) : (
            <AppointmentTable
              appointments={
                filteredAppointments
              }
              onEdit={handleEdit}
              onStatusChange={
                handleStatusChange
              }
            />
          )}

        </div>
      </div>

      {/* ======================================================
          EDIT MODAL
      ======================================================= */}
      <EditAppointmentModal
        appointment={
          editingAppointment
        }
        patients={patientsForEdit}
        dentists={dentists}
        loadingOptions={
          loadingPatients ||
          dentistsLoading
        }
        onClose={
          handleCloseEdit
        }
        onSave={
          handleUpdateAppointment
        }
      />

    </div>
  );
}