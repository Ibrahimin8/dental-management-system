import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState, } from "react";
import appointmentApi from "../../features/appointments/appointmentApi";
import AppointmentTable from "../../features/appointments/AppointmentTable";
import EditAppointmentModal from "../../features/appointments/EditAppointmentModal";
import patientApi from "../../features/patients/patientApi";
import { useGetDentistsQuery, } from "../../features/dentists/dentistApi";
/**
 * Convert Date to datetime-local value.
 */
function getMinDateTime() {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset)
        .toISOString()
        .slice(0, 16);
}
/**
 * Safely extract API error message.
 */
function getErrorMessage(error, fallback) {
    if (error instanceof Error) {
        return error.message;
    }
    if (typeof error === "object" &&
        error !== null) {
        const possibleError = error;
        const message = possibleError.message ??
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
function getPatientName(patient) {
    const firstName = patient.user?.firstName ?? "";
    const lastName = patient.user?.lastName ?? "";
    return (`${firstName} ${lastName}`.trim() ||
        "Unnamed Patient");
}
/**
 * Get dentist's full name.
 */
function getDentistName(dentist) {
    const firstName = dentist.user?.firstName ?? "";
    const lastName = dentist.user?.lastName ?? "";
    return (`${firstName} ${lastName}`.trim() ||
        `Dentist #${dentist.id}`);
}
export default function AppointmentsPage() {
    /* ============================================================
       STATE
    ============================================================ */
    const [appointments, setAppointments,] = useState([]);
    const [patients, setPatients,] = useState([]);
    const [loadingAppointments, setLoadingAppointments,] = useState(true);
    const [loadingPatients, setLoadingPatients,] = useState(true);
    const [createLoading, setCreateLoading,] = useState(false);
    const [pageError, setPageError,] = useState("");
    const [createError, setCreateError,] = useState("");
    const [successMessage, setSuccessMessage,] = useState("");
    const [search, setSearch,] = useState("");
    const [statusFilter, setStatusFilter,] = useState("ALL");
    const [showCreateForm, setShowCreateForm,] = useState(false);
    const [editingAppointment, setEditingAppointment,] = useState(null);
    const [createForm, setCreateForm,] = useState({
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
    const { data: dentistData = [], isLoading: dentistsLoading, error: dentistsError, } = useGetDentistsQuery();
    const dentists = dentistData;
    /* ============================================================
       LOAD APPOINTMENTS
    ============================================================ */
    async function loadAppointments() {
        try {
            setLoadingAppointments(true);
            setPageError("");
            const data = await appointmentApi.getAll();
            setAppointments(data);
        }
        catch (error) {
            setPageError(getErrorMessage(error, "Failed to load appointments."));
        }
        finally {
            setLoadingAppointments(false);
        }
    }
    /* ============================================================
       LOAD PATIENTS
    ============================================================ */
    async function loadPatients() {
        try {
            setLoadingPatients(true);
            const data = await patientApi.getAll();
            setPatients(data);
        }
        catch (error) {
            setPageError(getErrorMessage(error, "Failed to load patients."));
        }
        finally {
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
        setPageError(getErrorMessage(dentistsError, "Failed to load dentists."));
    }, [dentistsError]);
    /* ============================================================
       ACTIVE PATIENTS
    ============================================================ */
    const activePatients = useMemo(() => {
        return patients.filter((patient) => patient.isActive);
    }, [patients]);
    /* ============================================================
       PATIENTS FOR EDITING
       
       If the appointment currently belongs to an inactive
       patient, keep that patient available in the edit dropdown.
    ============================================================ */
    const patientsForEdit = useMemo(() => {
        if (!editingAppointment) {
            return activePatients;
        }
        const currentPatientNumber = editingAppointment.patient
            ?.patientNumber;
        if (!currentPatientNumber) {
            return activePatients;
        }
        const currentPatient = patients.find((patient) => patient.patientNumber ===
            currentPatientNumber);
        if (!currentPatient ||
            currentPatient.isActive) {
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
    const filteredAppointments = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();
        return appointments.filter((appointment) => {
            /**
             * Status filter.
             */
            if (statusFilter !== "ALL" &&
                appointment.status !==
                    statusFilter) {
                return false;
            }
            /**
             * Search.
             */
            if (!normalizedSearch) {
                return true;
            }
            const patientNumber = appointment.patient
                ?.patientNumber ?? "";
            const patientName = appointment.patient
                ?.user
                ? `${appointment.patient.user.firstName ?? ""} ${appointment.patient.user.lastName ?? ""}`.trim()
                : "";
            const dentistName = appointment.dentist
                ?.user
                ? `${appointment.dentist.user.firstName ?? ""} ${appointment.dentist.user.lastName ?? ""}`.trim()
                : "";
            const reason = appointment.reason ?? "";
            const notes = appointment.notes ?? "";
            const searchableText = [
                patientNumber,
                patientName,
                dentistName,
                reason,
                notes,
                appointment.status,
            ]
                .join(" ")
                .toLowerCase();
            return searchableText.includes(normalizedSearch);
        });
    }, [
        appointments,
        search,
        statusFilter,
    ]);
    /* ============================================================
       FORM FIELD UPDATE
    ============================================================ */
    function updateCreateField(field, value) {
        setCreateForm((previous) => ({
            ...previous,
            [field]: value,
        }));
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
    async function handleCreateAppointment(event) {
        event.preventDefault();
        setCreateError("");
        setSuccessMessage("");
        /**
         * Validate patient.
         */
        if (!createForm.patientNumber) {
            setCreateError("Please select a patient.");
            return;
        }
        /**
         * Validate dentist.
         */
        if (!createForm.dentistId) {
            setCreateError("Please select a dentist.");
            return;
        }
        /**
         * Validate date.
         */
        if (!createForm.date) {
            setCreateError("Please select the appointment date and time.");
            return;
        }
        const selectedDate = new Date(createForm.date);
        if (Number.isNaN(selectedDate.getTime())) {
            setCreateError("Invalid appointment date.");
            return;
        }
        /**
         * Do not allow appointments in the past.
         */
        if (selectedDate.getTime() <
            Date.now()) {
            setCreateError("Appointment date and time cannot be in the past.");
            return;
        }
        /**
         * Build backend payload.
         */
        const payload = {
            patientNumber: createForm.patientNumber,
            dentistId: Number(createForm.dentistId),
            date: selectedDate.toISOString(),
            reason: createForm.reason.trim() ||
                undefined,
            notes: createForm.notes.trim() ||
                undefined,
        };
        try {
            setCreateLoading(true);
            const created = await appointmentApi.create(payload);
            /**
             * Add newly created appointment
             * to the top of the table.
             */
            setAppointments((previous) => [
                created,
                ...previous,
            ]);
            resetCreateForm();
            setShowCreateForm(false);
            setSuccessMessage("Appointment created successfully.");
        }
        catch (error) {
            setCreateError(getErrorMessage(error, "Failed to create appointment."));
        }
        finally {
            setCreateLoading(false);
        }
    }
    /* ============================================================
       UPDATE APPOINTMENT
    ============================================================ */
    async function handleUpdateAppointment(id, payload) {
        setPageError("");
        setSuccessMessage("");
        try {
            const updated = await appointmentApi.update(id, payload);
            /**
             * Replace updated appointment
             * inside local state.
             */
            setAppointments((previous) => previous.map((appointment) => appointment.id === id
                ? updated
                : appointment));
            setSuccessMessage("Appointment updated successfully.");
        }
        catch (error) {
            const message = getErrorMessage(error, "Failed to update appointment.");
            setPageError(message);
            throw error;
        }
    }
    /* ============================================================
       UPDATE APPOINTMENT STATUS
    ============================================================ */
    async function handleStatusChange(appointment, status) {
        setPageError("");
        setSuccessMessage("");
        try {
            const updated = await appointmentApi.updateStatus(appointment.id, { status });
            setAppointments((previous) => previous.map((item) => item.id === appointment.id
                ? updated
                : item));
            setSuccessMessage(`Appointment status changed to ${status}.`);
        }
        catch (error) {
            setPageError(getErrorMessage(error, "Failed to update appointment status."));
        }
    }
    /* ============================================================
       OPEN EDIT MODAL
    ============================================================ */
    function handleEdit(appointment) {
        setPageError("");
        setSuccessMessage("");
        setEditingAppointment(appointment);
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
        ]);
    }
    /* ============================================================
       LOADING
    ============================================================ */
    const pageLoading = loadingAppointments ||
        loadingPatients ||
        dentistsLoading;
    /* ============================================================
       RENDER
    ============================================================ */
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { className: "flex flex-col gap-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Appointments" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Manage patient appointments, dentists, schedules, and statuses." })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { type: "button", onClick: handleRefresh, disabled: pageLoading, className: "rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50", children: pageLoading
                                    ? "Refreshing..."
                                    : "Refresh" }), _jsx("button", { type: "button", onClick: () => {
                                    setShowCreateForm((previous) => !previous);
                                    setCreateError("");
                                }, className: "rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700", children: showCreateForm
                                    ? "Close Form"
                                    : "+ New Appointment" })] })] }), successMessage && (_jsx("div", { className: "rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700", children: successMessage })), pageError && (_jsx("div", { className: "rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700", children: pageError })), showCreateForm && (_jsxs("div", { className: "rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsxs("div", { className: "border-b px-6 py-4", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Create Appointment" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Select a patient and dentist and schedule the appointment." })] }), _jsxs("form", { onSubmit: handleCreateAppointment, className: "space-y-5 p-6", children: [createError && (_jsx("div", { className: "rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700", children: createError })), _jsxs("div", { children: [_jsx("label", { htmlFor: "create-patient", className: "mb-1 block text-sm font-medium text-gray-700", children: "Patient" }), _jsxs("select", { id: "create-patient", value: createForm.patientNumber, onChange: (event) => updateCreateField("patientNumber", event.target.value), disabled: loadingPatients ||
                                            createLoading, required: true, className: "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100", children: [_jsx("option", { value: "", children: "Select patient" }), activePatients.map((patient) => (_jsxs("option", { value: patient.patientNumber, children: [patient.patientNumber, " ", "\u2014", " ", getPatientName(patient)] }, patient.id)))] }), _jsx("p", { className: "mt-1 text-xs text-gray-500", children: "Patient number is generated automatically by the system." })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "create-dentist", className: "mb-1 block text-sm font-medium text-gray-700", children: "Dentist" }), _jsxs("select", { id: "create-dentist", value: createForm.dentistId, onChange: (event) => updateCreateField("dentistId", event.target.value), disabled: dentistsLoading ||
                                            createLoading, required: true, className: "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100", children: [_jsx("option", { value: "", children: "Select dentist" }), dentists.map((dentist) => (_jsx("option", { value: dentist.id, children: getDentistName(dentist) }, dentist.id)))] }), dentists.length === 0 &&
                                        !dentistsLoading && (_jsx("p", { className: "mt-1 text-xs text-red-600", children: "No dentists are available." }))] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "create-date", className: "mb-1 block text-sm font-medium text-gray-700", children: "Appointment Date & Time" }), _jsx("input", { id: "create-date", type: "datetime-local", min: getMinDateTime(), value: createForm.date, onChange: (event) => updateCreateField("date", event.target.value), disabled: createLoading, required: true, className: "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "create-reason", className: "mb-1 block text-sm font-medium text-gray-700", children: "Reason" }), _jsx("input", { id: "create-reason", type: "text", value: createForm.reason, onChange: (event) => updateCreateField("reason", event.target.value), disabled: createLoading, placeholder: "Reason for appointment", className: "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "create-notes", className: "mb-1 block text-sm font-medium text-gray-700", children: "Notes" }), _jsx("textarea", { id: "create-notes", value: createForm.notes, onChange: (event) => updateCreateField("notes", event.target.value), disabled: createLoading, rows: 4, placeholder: "Additional appointment notes...", className: "w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100" })] }), _jsxs("div", { className: "flex justify-end gap-3 border-t pt-4", children: [_jsx("button", { type: "button", onClick: () => {
                                            resetCreateForm();
                                            setShowCreateForm(false);
                                        }, disabled: createLoading, className: "rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50", children: "Cancel" }), _jsx("button", { type: "submit", disabled: createLoading ||
                                            loadingPatients ||
                                            dentistsLoading, className: "rounded-md bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: createLoading
                                            ? "Creating..."
                                            : "Create Appointment" })] })] })] })), _jsx("div", { className: "rounded-xl border border-gray-200 bg-white p-4 shadow-sm", children: _jsxs("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-3", children: [_jsxs("div", { className: "md:col-span-2", children: [_jsx("label", { htmlFor: "appointment-search", className: "mb-1 block text-sm font-medium text-gray-700", children: "Search" }), _jsx("input", { id: "appointment-search", type: "search", value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Search patient, dentist, reason, notes...", className: "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "status-filter", className: "mb-1 block text-sm font-medium text-gray-700", children: "Status" }), _jsxs("select", { id: "status-filter", value: statusFilter, onChange: (event) => setStatusFilter(event.target.value), className: "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500", children: [_jsx("option", { value: "ALL", children: "All Statuses" }), _jsx("option", { value: "SCHEDULED", children: "Scheduled" }), _jsx("option", { value: "CONFIRMED", children: "Confirmed" }), _jsx("option", { value: "CHECKED_IN", children: "Checked In" }), _jsx("option", { value: "COMPLETED", children: "Completed" }), _jsx("option", { value: "CANCELLED", children: "Cancelled" }), _jsx("option", { value: "NO_SHOW", children: "No Show" })] })] })] }) }), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", children: [_jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Total Appointments" }), _jsx("p", { className: "mt-1 text-2xl font-bold text-gray-900", children: appointments.length })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Scheduled" }), _jsx("p", { className: "mt-1 text-2xl font-bold text-gray-900", children: appointments.filter((appointment) => appointment.status ===
                                    "SCHEDULED").length })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Confirmed" }), _jsx("p", { className: "mt-1 text-2xl font-bold text-gray-900", children: appointments.filter((appointment) => appointment.status ===
                                    "CONFIRMED").length })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Completed" }), _jsx("p", { className: "mt-1 text-2xl font-bold text-gray-900", children: appointments.filter((appointment) => appointment.status ===
                                    "COMPLETED").length })] })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsx("div", { className: "border-b px-6 py-4", children: _jsx("div", { className: "flex items-center justify-between", children: _jsxs("div", { children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Appointment List" }), _jsxs("p", { className: "mt-1 text-sm text-gray-500", children: ["Showing", " ", filteredAppointments.length, " ", "of", " ", appointments.length, " ", "appointments"] })] }) }) }), _jsx("div", { className: "p-4", children: loadingAppointments ? (_jsx("div", { className: "flex min-h-[200px] items-center justify-center", children: _jsx("div", { className: "text-sm text-gray-500", children: "Loading appointments..." }) })) : (_jsx(AppointmentTable, { appointments: filteredAppointments, onEdit: handleEdit, onStatusChange: handleStatusChange })) })] }), _jsx(EditAppointmentModal, { appointment: editingAppointment, patients: patientsForEdit, dentists: dentists, loadingOptions: loadingPatients ||
                    dentistsLoading, onClose: handleCloseEdit, onSave: handleUpdateAppointment })] }));
}
