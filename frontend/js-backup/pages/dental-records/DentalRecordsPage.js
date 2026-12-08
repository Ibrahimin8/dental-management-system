import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState, } from "react";
import dentalRecordApi from "../../features/dental-records/dentalRecordApi";
import DentalRecordsTable from "../../features/dental-records/DentalRecordsTable";
import patientApi from "../../features/patients/patientApi";
import { useGetDentistsQuery, } from "../../features/dentists/dentistApi";
/* ============================================================
   API
============================================================ */
const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
    "http://localhost:3000/api";
/* ============================================================
   ERROR HELPER
============================================================ */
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
/* ============================================================
   TOKEN
============================================================ */
function getToken() {
    return (localStorage.getItem("accessToken") ||
        localStorage.getItem("access_token") ||
        localStorage.getItem("token") ||
        "");
}
/* ============================================================
   REQUEST HEADERS
============================================================ */
function getRequestHeaders() {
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
function getPatientName(patient) {
    const firstName = patient.user?.firstName ??
        "";
    const lastName = patient.user?.lastName ??
        "";
    return (`${firstName} ${lastName}`.trim() ||
        "Unnamed Patient");
}
/* ============================================================
   DENTIST NAME
============================================================ */
function getDentistName(dentist) {
    const firstName = dentist.user?.firstName ??
        "";
    const lastName = dentist.user?.lastName ??
        "";
    return (`${firstName} ${lastName}`.trim() ||
        `Dentist #${dentist.id}`);
}
/* ============================================================
   APPOINTMENT PATIENT NAME
============================================================ */
function getAppointmentPatientName(appointment) {
    const firstName = appointment.patient?.user
        ?.firstName ??
        "";
    const lastName = appointment.patient?.user
        ?.lastName ??
        "";
    return (`${firstName} ${lastName}`.trim() ||
        `Patient #${appointment.patientId}`);
}
/* ============================================================
   APPOINTMENT DENTIST NAME
============================================================ */
function getAppointmentDentistName(appointment) {
    const firstName = appointment.dentist?.user
        ?.firstName ??
        "";
    const lastName = appointment.dentist?.user
        ?.lastName ??
        "";
    return (`${firstName} ${lastName}`.trim() ||
        `Dentist #${appointment.dentistId}`);
}
/* ============================================================
   DATE TIME
============================================================ */
function formatDateTime(value) {
    if (!value) {
        return "—";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "—";
    }
    return date.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
}
/* ============================================================
   DATE
============================================================ */
function formatDate(value) {
    if (!value) {
        return "—";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "—";
    }
    return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}
/* ============================================================
   STATUS
============================================================ */
function formatStatus(status) {
    if (!status) {
        return "—";
    }
    return status
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}
/* ============================================================
   EMPTY FORM
============================================================ */
const emptyForm = {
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
    const [records, setRecords,] = useState([]);
    const [patients, setPatients,] = useState([]);
    const [appointments, setAppointments,] = useState([]);
    const [loadingRecords, setLoadingRecords,] = useState(true);
    const [loadingPatients, setLoadingPatients,] = useState(true);
    const [loadingAppointments, setLoadingAppointments,] = useState(true);
    const [saving, setSaving,] = useState(false);
    const [deleting, setDeleting,] = useState(false);
    const [pageError, setPageError,] = useState("");
    const [successMessage, setSuccessMessage,] = useState("");
    const [search, setSearch,] = useState("");
    const [patientFilter, setPatientFilter,] = useState("ALL");
    const [dentistFilter, setDentistFilter,] = useState("ALL");
    const [showForm, setShowForm,] = useState(false);
    const [editingRecord, setEditingRecord,] = useState(null);
    const [viewingRecord, setViewingRecord,] = useState(null);
    const [form, setForm,] = useState(emptyForm);
    const [formError, setFormError,] = useState("");
    /* ==========================================================
       DENTISTS
    ========================================================== */
    const { data: dentistData = [], isLoading: dentistsLoading, error: dentistsError, } = useGetDentistsQuery();
    const dentists = dentistData;
    /* ==========================================================
       LOAD DENTAL RECORDS
    ========================================================== */
    async function loadRecords() {
        try {
            setLoadingRecords(true);
            setPageError("");
            const data = await dentalRecordApi.getAll();
            setRecords(data);
        }
        catch (error) {
            setPageError(getErrorMessage(error, "Failed to load dental records."));
        }
        finally {
            setLoadingRecords(false);
        }
    }
    /* ==========================================================
       LOAD PATIENTS
    ========================================================== */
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
    /* ==========================================================
       LOAD APPOINTMENTS
    ========================================================== */
    async function loadAppointments() {
        try {
            setLoadingAppointments(true);
            const response = await fetch(`${API_BASE_URL}/appointments`, {
                method: "GET",
                headers: getRequestHeaders(),
            });
            const text = await response.text();
            let data = null;
            try {
                data = text
                    ? JSON.parse(text)
                    : null;
            }
            catch {
                data = text;
            }
            if (!response.ok) {
                let message = `Failed to load appointments. Status ${response.status}`;
                if (data &&
                    typeof data === "object" &&
                    "message" in data) {
                    const apiMessage = data.message;
                    if (Array.isArray(apiMessage)) {
                        message =
                            apiMessage.join(", ");
                    }
                    else if (typeof apiMessage ===
                        "string") {
                        message = apiMessage;
                    }
                }
                throw new Error(message);
            }
            const appointmentData = Array.isArray(data)
                ? data
                : [];
            setAppointments(appointmentData);
        }
        catch (error) {
            setPageError(getErrorMessage(error, "Failed to load appointments."));
        }
        finally {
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
        setPageError(getErrorMessage(dentistsError, "Failed to load dentists."));
    }, [dentistsError]);
    /* ==========================================================
       ACTIVE PATIENTS
    ========================================================== */
    const activePatients = useMemo(() => {
        return patients.filter((patient) => patient.isActive);
    }, [patients]);
    /* ==========================================================
       AVAILABLE APPOINTMENTS
    ========================================================== */
    const availableAppointments = useMemo(() => {
        return [...appointments]
            .filter((appointment) => appointment.status !==
            "CANCELLED" &&
            appointment.status !==
                "NO_SHOW")
            .sort((a, b) => new Date(a.date).getTime() -
            new Date(b.date).getTime());
    }, [appointments]);
    /* ==========================================================
       SELECTED APPOINTMENT
    ========================================================== */
    const selectedAppointment = useMemo(() => {
        if (!form.appointmentId) {
            return null;
        }
        return (appointments.find((appointment) => appointment.id ===
            Number(form.appointmentId)) ?? null);
    }, [
        appointments,
        form.appointmentId,
    ]);
    /* ==========================================================
       FORM FIELD UPDATE
    ========================================================== */
    function updateForm(field, value) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    }
    /* ==========================================================
       APPOINTMENT CHANGE
    ========================================================== */
    function handleAppointmentChange(appointmentId) {
        const appointment = appointments.find((item) => item.id ===
            Number(appointmentId));
        if (!appointment) {
            setForm((previous) => ({
                ...previous,
                appointmentId: "",
                patientId: "",
                dentistId: "",
            }));
            return;
        }
        setForm((previous) => ({
            ...previous,
            appointmentId,
            patientId: appointment.patientId.toString(),
            dentistId: appointment.dentistId.toString(),
        }));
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
    async function handleCreate(event) {
        event.preventDefault();
        setFormError("");
        setSuccessMessage("");
        /* --------------------------------------------------------
           VALIDATION
        -------------------------------------------------------- */
        if (!form.appointmentId) {
            setFormError("Please select an appointment.");
            return;
        }
        if (!form.patientId) {
            setFormError("The selected appointment does not have a patient.");
            return;
        }
        if (!form.dentistId) {
            setFormError("The selected appointment does not have a dentist.");
            return;
        }
        const payload = {
            appointmentId: Number(form.appointmentId),
            patientId: Number(form.patientId),
            dentistId: Number(form.dentistId),
            toothNumber: form.toothNumber.trim() ||
                undefined,
            examination: form.examination.trim() ||
                undefined,
            diagnosis: form.diagnosis.trim() ||
                undefined,
            clinicalNotes: form.clinicalNotes.trim() ||
                undefined,
        };
        try {
            setSaving(true);
            const created = await dentalRecordApi.create(payload);
            setRecords((previous) => [
                created,
                ...previous,
            ]);
            setSuccessMessage("Dental record created successfully.");
            handleCloseForm();
        }
        catch (error) {
            setFormError(getErrorMessage(error, "Failed to create dental record."));
        }
        finally {
            setSaving(false);
        }
    }
    /* ==========================================================
       OPEN EDIT
    ========================================================== */
    function handleEdit(record) {
        setEditingRecord(record);
        setForm({
            appointmentId: record.appointmentId.toString(),
            patientId: record.patientId.toString(),
            dentistId: record.dentistId.toString(),
            toothNumber: record.toothNumber ?? "",
            examination: record.examination ?? "",
            diagnosis: record.diagnosis ?? "",
            clinicalNotes: record.clinicalNotes ?? "",
        });
        setFormError("");
        setPageError("");
        setSuccessMessage("");
        setShowForm(true);
    }
    /* ==========================================================
       UPDATE RECORD
    ========================================================== */
    async function handleUpdate(event) {
        event.preventDefault();
        if (!editingRecord) {
            return;
        }
        setFormError("");
        setSuccessMessage("");
        const payload = {
            toothNumber: form.toothNumber.trim() ||
                undefined,
            examination: form.examination.trim() ||
                undefined,
            diagnosis: form.diagnosis.trim() ||
                undefined,
            clinicalNotes: form.clinicalNotes.trim() ||
                undefined,
        };
        try {
            setSaving(true);
            const updated = await dentalRecordApi.update(editingRecord.id, payload);
            setRecords((previous) => previous.map((record) => record.id ===
                editingRecord.id
                ? updated
                : record));
            setSuccessMessage("Dental record updated successfully.");
            handleCloseForm();
        }
        catch (error) {
            setFormError(getErrorMessage(error, "Failed to update dental record."));
        }
        finally {
            setSaving(false);
        }
    }
    /* ==========================================================
       DELETE RECORD
    ========================================================== */
    async function handleDelete(record) {
        const patientName = record.patient
            ? getPatientName(record.patient)
            : "this patient";
        const confirmed = window.confirm(`Are you sure you want to delete the dental record for ${patientName}?\n\nThis action cannot be undone.`);
        if (!confirmed) {
            return;
        }
        try {
            setDeleting(true);
            setPageError("");
            setSuccessMessage("");
            await dentalRecordApi.remove(record.id);
            setRecords((previous) => previous.filter((item) => item.id !== record.id));
            setSuccessMessage("Dental record deleted successfully.");
        }
        catch (error) {
            setPageError(getErrorMessage(error, "Failed to delete dental record."));
        }
        finally {
            setDeleting(false);
        }
    }
    /* ==========================================================
       FILTER RECORDS
    ========================================================== */
    const filteredRecords = useMemo(() => {
        const normalizedSearch = search
            .trim()
            .toLowerCase();
        return records.filter((record) => {
            /* Patient filter */
            if (patientFilter !==
                "ALL" &&
                record.patientId.toString() !==
                    patientFilter) {
                return false;
            }
            /* Dentist filter */
            if (dentistFilter !==
                "ALL" &&
                record.dentistId.toString() !==
                    dentistFilter) {
                return false;
            }
            /* Search */
            if (!normalizedSearch) {
                return true;
            }
            const patientNumber = record.patient
                ?.patientNumber ??
                "";
            const patientName = record.patient?.user
                ? `${record.patient.user.firstName ?? ""} ${record.patient.user.lastName ?? ""}`
                : "";
            const dentistName = record.dentist?.user
                ? `${record.dentist.user.firstName ?? ""} ${record.dentist.user.lastName ?? ""}`
                : "";
            const appointmentReason = record.appointment?.reason ??
                "";
            const appointmentStatus = record.appointment?.status ??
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
            return searchableText.includes(normalizedSearch);
        });
    }, [
        records,
        search,
        patientFilter,
        dentistFilter,
    ]);
    /* ==========================================================
       STATISTICS
    ========================================================== */
    const totalRecords = records.length;
    const recordsWithDiagnosis = records.filter((record) => Boolean(record.diagnosis?.trim())).length;
    const recordsWithExamination = records.filter((record) => Boolean(record.examination?.trim())).length;
    const recordsWithTooth = records.filter((record) => Boolean(record.toothNumber?.trim())).length;
    /* ==========================================================
       PAGE LOADING
    ========================================================== */
    const pageLoading = loadingRecords ||
        loadingPatients ||
        loadingAppointments ||
        dentistsLoading;
    /* ==========================================================
       RENDER
    ========================================================== */
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { className: "flex flex-col gap-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Dental Records" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Manage patient examinations, diagnoses, tooth records, and clinical notes." })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { type: "button", onClick: () => {
                                    loadRecords();
                                    loadPatients();
                                    loadAppointments();
                                }, disabled: pageLoading, className: "rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50", children: pageLoading
                                    ? "Refreshing..."
                                    : "Refresh" }), _jsx("button", { type: "button", onClick: handleOpenCreate, disabled: loadingAppointments, className: "rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: "+ New Dental Record" })] })] }), successMessage && (_jsx("div", { className: "rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700", children: successMessage })), pageError && (_jsx("div", { className: "rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700", children: pageError })), showForm && (_jsxs("div", { className: "rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsxs("div", { className: "border-b px-6 py-4", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: editingRecord
                                    ? "Edit Dental Record"
                                    : "Create Dental Record" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: editingRecord
                                    ? `Update clinical information for record #${editingRecord.id}.`
                                    : "Select an appointment first. The patient and dentist will be populated automatically." })] }), _jsxs("form", { onSubmit: editingRecord
                            ? handleUpdate
                            : handleCreate, className: "space-y-5 p-6", children: [formError && (_jsx("div", { className: "rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700", children: formError })), _jsxs("div", { children: [_jsxs("label", { htmlFor: "dental-record-appointment", className: "mb-1 block text-sm font-medium text-gray-700", children: ["Appointment", !editingRecord && (_jsx("span", { className: "ml-1 text-red-500", children: "*" }))] }), editingRecord ? (_jsxs("div", { className: "rounded-md border border-gray-300 bg-gray-50 px-3 py-3", children: [_jsxs("div", { className: "text-sm font-semibold text-gray-900", children: ["Appointment #", editingRecord.appointmentId] }), editingRecord.appointment && (_jsxs(_Fragment, { children: [_jsx("div", { className: "mt-1 text-sm text-gray-700", children: getAppointmentPatientName(editingRecord.appointment) }), _jsx("div", { className: "mt-1 text-xs text-gray-500", children: formatDateTime(editingRecord
                                                            .appointment
                                                            .date) })] })), _jsx("p", { className: "mt-2 text-xs text-gray-500", children: "The appointment cannot be changed after a dental record has been created." })] })) : (_jsxs("select", { id: "dental-record-appointment", value: form.appointmentId, onChange: (event) => handleAppointmentChange(event.target.value), disabled: saving ||
                                            loadingAppointments, required: true, className: "w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100", children: [_jsx("option", { value: "", children: loadingAppointments
                                                    ? "Loading appointments..."
                                                    : "Select appointment" }), availableAppointments.map((appointment) => (_jsx("option", { value: appointment.id, children: `#${appointment.id} — ${getAppointmentPatientName(appointment)} — ${formatDateTime(appointment.date)}` }, appointment.id)))] })), !editingRecord &&
                                        selectedAppointment && (_jsxs("div", { className: "mt-3 rounded-lg border border-blue-200 bg-blue-50 p-4", children: [_jsxs("div", { className: "grid grid-cols-1 gap-3 md:grid-cols-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-blue-700", children: "Patient" }), _jsx("p", { className: "mt-1 text-sm font-medium text-gray-900", children: getAppointmentPatientName(selectedAppointment) }), _jsx("p", { className: "text-xs text-gray-500", children: selectedAppointment
                                                                    .patient
                                                                    ?.patientNumber ??
                                                                    "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-blue-700", children: "Dentist" }), _jsxs("p", { className: "mt-1 text-sm font-medium text-gray-900", children: ["Dr.", " ", getAppointmentDentistName(selectedAppointment)] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-blue-700", children: "Appointment" }), _jsx("p", { className: "mt-1 text-sm font-medium text-gray-900", children: formatDateTime(selectedAppointment.date) }), _jsxs("p", { className: "text-xs text-gray-500", children: ["Status:", " ", formatStatus(selectedAppointment.status)] })] })] }), selectedAppointment.reason && (_jsxs("div", { className: "mt-3 border-t border-blue-200 pt-3", children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-blue-700", children: "Reason" }), _jsx("p", { className: "mt-1 text-sm text-gray-700", children: selectedAppointment.reason })] }))] }))] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "dental-record-patient", className: "mb-1 block text-sm font-medium text-gray-700", children: "Patient" }), _jsxs("select", { id: "dental-record-patient", value: form.patientId, disabled: true, className: "w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700", children: [_jsx("option", { value: "", children: "Select appointment first" }), activePatients
                                                .filter((patient) => patient.id.toString() ===
                                                form.patientId)
                                                .map((patient) => (_jsxs("option", { value: patient.id, children: [patient.patientNumber, " \u2014", " ", getPatientName(patient)] }, patient.id)))] }), _jsx("p", { className: "mt-1 text-xs text-gray-500", children: "Patient is automatically determined from the selected appointment." })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "dental-record-dentist", className: "mb-1 block text-sm font-medium text-gray-700", children: "Dentist" }), _jsxs("select", { id: "dental-record-dentist", value: form.dentistId, disabled: true, className: "w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700", children: [_jsx("option", { value: "", children: "Select appointment first" }), dentists
                                                .filter((dentist) => dentist.id.toString() ===
                                                form.dentistId)
                                                .map((dentist) => (_jsx("option", { value: dentist.id, children: getDentistName(dentist) }, dentist.id)))] }), _jsx("p", { className: "mt-1 text-xs text-gray-500", children: "Dentist is automatically determined from the selected appointment." })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "dental-record-tooth", className: "mb-1 block text-sm font-medium text-gray-700", children: "Tooth Number" }), _jsx("input", { id: "dental-record-tooth", type: "text", value: form.toothNumber, onChange: (event) => updateForm("toothNumber", event.target.value), disabled: saving, placeholder: "Example: 16", className: "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100" }), _jsx("p", { className: "mt-1 text-xs text-gray-500", children: "Enter the tooth number using your clinic's numbering system." })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "dental-record-examination", className: "mb-1 block text-sm font-medium text-gray-700", children: "Examination" }), _jsx("textarea", { id: "dental-record-examination", value: form.examination, onChange: (event) => updateForm("examination", event.target.value), disabled: saving, rows: 4, placeholder: "Describe the clinical examination findings...", className: "w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "dental-record-diagnosis", className: "mb-1 block text-sm font-medium text-gray-700", children: "Diagnosis" }), _jsx("textarea", { id: "dental-record-diagnosis", value: form.diagnosis, onChange: (event) => updateForm("diagnosis", event.target.value), disabled: saving, rows: 3, placeholder: "Enter the dental diagnosis...", className: "w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "dental-record-notes", className: "mb-1 block text-sm font-medium text-gray-700", children: "Clinical Notes" }), _jsx("textarea", { id: "dental-record-notes", value: form.clinicalNotes, onChange: (event) => updateForm("clinicalNotes", event.target.value), disabled: saving, rows: 5, placeholder: "Enter additional clinical notes...", className: "w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100" })] }), _jsxs("div", { className: "flex justify-end gap-3 border-t pt-4", children: [_jsx("button", { type: "button", onClick: handleCloseForm, disabled: saving, className: "rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50", children: "Cancel" }), _jsx("button", { type: "submit", disabled: saving ||
                                            loadingPatients ||
                                            loadingAppointments ||
                                            dentistsLoading ||
                                            (!editingRecord &&
                                                !form.appointmentId), className: "rounded-md bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: saving
                                            ? "Saving..."
                                            : editingRecord
                                                ? "Update Record"
                                                : "Create Record" })] })] })] })), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", children: [_jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Total Records" }), _jsx("p", { className: "mt-1 text-2xl font-bold text-gray-900", children: totalRecords })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "With Diagnosis" }), _jsx("p", { className: "mt-1 text-2xl font-bold text-gray-900", children: recordsWithDiagnosis })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "With Examination" }), _jsx("p", { className: "mt-1 text-2xl font-bold text-gray-900", children: recordsWithExamination })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Tooth Records" }), _jsx("p", { className: "mt-1 text-2xl font-bold text-gray-900", children: recordsWithTooth })] })] }), _jsx("div", { className: "rounded-xl border border-gray-200 bg-white p-4 shadow-sm", children: _jsxs("div", { className: "grid grid-cols-1 gap-4 lg:grid-cols-3", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "dental-record-search", className: "mb-1 block text-sm font-medium text-gray-700", children: "Search" }), _jsx("input", { id: "dental-record-search", type: "search", value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Search patient, appointment, dentist, diagnosis...", className: "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "dental-record-patient-filter", className: "mb-1 block text-sm font-medium text-gray-700", children: "Patient" }), _jsxs("select", { id: "dental-record-patient-filter", value: patientFilter, onChange: (event) => setPatientFilter(event.target.value), className: "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500", children: [_jsx("option", { value: "ALL", children: "All Patients" }), patients.map((patient) => (_jsxs("option", { value: patient.id, children: [patient.patientNumber, " \u2014", " ", getPatientName(patient)] }, patient.id)))] })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "dental-record-dentist-filter", className: "mb-1 block text-sm font-medium text-gray-700", children: "Dentist" }), _jsxs("select", { id: "dental-record-dentist-filter", value: dentistFilter, onChange: (event) => setDentistFilter(event.target.value), className: "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500", children: [_jsx("option", { value: "ALL", children: "All Dentists" }), dentists.map((dentist) => (_jsx("option", { value: dentist.id, children: getDentistName(dentist) }, dentist.id)))] })] })] }) }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsx("div", { className: "flex flex-col gap-2 border-b px-6 py-4 sm:flex-row sm:items-center sm:justify-between", children: _jsxs("div", { children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Dental Record List" }), _jsxs("p", { className: "mt-1 text-sm text-gray-500", children: ["Showing", " ", filteredRecords.length, " ", "of", " ", records.length, " ", "records"] })] }) }), _jsx("div", { className: "p-4", children: loadingRecords ? (_jsx("div", { className: "flex min-h-[250px] items-center justify-center", children: _jsx("div", { className: "text-sm text-gray-500", children: "Loading dental records..." }) })) : (_jsx(DentalRecordsTable, { records: filteredRecords, onView: (record) => setViewingRecord(record), onEdit: handleEdit, onDelete: handleDelete })) })] }), viewingRecord && (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4", role: "dialog", "aria-modal": "true", "aria-labelledby": "view-dental-record-title", children: _jsxs("div", { className: "max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl", children: [_jsxs("div", { className: "flex items-center justify-between border-b px-6 py-4", children: [_jsxs("div", { children: [_jsxs("h2", { id: "view-dental-record-title", className: "text-xl font-semibold text-gray-900", children: ["Dental Record #", viewingRecord.id] }), _jsxs("p", { className: "mt-1 text-sm text-gray-500", children: ["Created", " ", formatDateTime(viewingRecord.createdAt)] })] }), _jsx("button", { type: "button", onClick: () => setViewingRecord(null), className: "rounded-md p-2 text-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700", "aria-label": "Close", children: "\u00D7" })] }), _jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { className: "rounded-lg border border-blue-200 bg-blue-50 p-4", children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-blue-700", children: "Linked Appointment" }), _jsxs("div", { className: "mt-2 grid grid-cols-1 gap-4 md:grid-cols-2", children: [_jsxs("div", { children: [_jsxs("p", { className: "text-sm font-semibold text-gray-900", children: ["Appointment #", viewingRecord.appointmentId] }), _jsx("p", { className: "mt-1 text-sm text-gray-700", children: formatDateTime(viewingRecord
                                                                .appointment
                                                                ?.date) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Status" }), _jsx("p", { className: "mt-1 text-sm font-medium text-gray-900", children: formatStatus(viewingRecord
                                                                .appointment
                                                                ?.status) })] })] }), viewingRecord
                                            .appointment
                                            ?.reason && (_jsxs("div", { className: "mt-3 border-t border-blue-200 pt-3", children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Appointment Reason" }), _jsx("p", { className: "mt-1 whitespace-pre-wrap text-sm text-gray-700", children: viewingRecord
                                                        .appointment
                                                        .reason })] }))] }), _jsxs("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-2", children: [_jsxs("div", { className: "rounded-lg border bg-gray-50 p-4", children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Patient" }), _jsx("p", { className: "mt-2 text-base font-semibold text-gray-900", children: viewingRecord.patient
                                                        ? getPatientName(viewingRecord.patient)
                                                        : "Unknown Patient" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: viewingRecord.patient
                                                        ?.patientNumber ??
                                                        "—" })] }), _jsxs("div", { className: "rounded-lg border bg-gray-50 p-4", children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Dentist" }), _jsx("p", { className: "mt-2 text-base font-semibold text-gray-900", children: viewingRecord.dentist
                                                        ? getDentistName(viewingRecord.dentist)
                                                        : "Unknown Dentist" }), _jsxs("p", { className: "mt-1 text-sm text-gray-500", children: ["Dentist ID:", " ", viewingRecord.dentistId] })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "mb-2 text-sm font-semibold text-gray-900", children: "Tooth Number" }), _jsx("div", { className: "rounded-lg border bg-white p-4 text-sm text-gray-700", children: viewingRecord.toothNumber ||
                                                "No tooth number recorded." })] }), _jsxs("div", { children: [_jsx("h3", { className: "mb-2 text-sm font-semibold text-gray-900", children: "Examination" }), _jsx("div", { className: "whitespace-pre-wrap rounded-lg border bg-white p-4 text-sm leading-6 text-gray-700", children: viewingRecord.examination ||
                                                "No examination recorded." })] }), _jsxs("div", { children: [_jsx("h3", { className: "mb-2 text-sm font-semibold text-gray-900", children: "Diagnosis" }), _jsx("div", { className: "whitespace-pre-wrap rounded-lg border bg-white p-4 text-sm leading-6 text-gray-700", children: viewingRecord.diagnosis ||
                                                "No diagnosis recorded." })] }), _jsxs("div", { children: [_jsx("h3", { className: "mb-2 text-sm font-semibold text-gray-900", children: "Clinical Notes" }), _jsx("div", { className: "whitespace-pre-wrap rounded-lg border bg-white p-4 text-sm leading-6 text-gray-700", children: viewingRecord
                                                .clinicalNotes ||
                                                "No clinical notes recorded." })] }), _jsxs("div", { children: [_jsx("h3", { className: "mb-2 text-sm font-semibold text-gray-900", children: "Treatments" }), _jsx("div", { className: "rounded-lg border bg-gray-50 p-4 text-sm text-gray-600", children: viewingRecord.treatments &&
                                                viewingRecord
                                                    .treatments.length >
                                                    0 ? (_jsxs("p", { children: [viewingRecord
                                                        .treatments
                                                        .length, " ", "treatment", viewingRecord
                                                        .treatments
                                                        .length !== 1
                                                        ? "s"
                                                        : "", " ", "associated with this dental record."] })) : (_jsx("p", { children: "No treatments are associated with this record yet." })) })] }), _jsxs("div", { children: [_jsx("h3", { className: "mb-2 text-sm font-semibold text-gray-900", children: "Structured Diagnoses" }), _jsx("div", { className: "rounded-lg border bg-gray-50 p-4 text-sm text-gray-600", children: viewingRecord
                                                .diagnoses &&
                                                viewingRecord
                                                    .diagnoses.length >
                                                    0 ? (_jsxs("p", { children: [viewingRecord
                                                        .diagnoses
                                                        .length, " ", "structured diagnosis", viewingRecord
                                                        .diagnoses
                                                        .length !== 1
                                                        ? "es"
                                                        : "", " ", "associated with this record."] })) : (_jsx("p", { children: "No structured diagnoses are associated with this record yet." })) })] })] }), _jsxs("div", { className: "flex justify-end gap-3 border-t px-6 py-4", children: [_jsx("button", { type: "button", onClick: () => {
                                        setViewingRecord(null);
                                        handleEdit(viewingRecord);
                                    }, className: "rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700", children: "Edit Record" }), _jsx("button", { type: "button", onClick: () => setViewingRecord(null), className: "rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50", children: "Close" })] })] }) })), deleting && (_jsx("div", { className: "pointer-events-none fixed bottom-6 right-6 z-[60] rounded-lg bg-gray-900 px-4 py-3 text-sm font-medium text-white shadow-lg", children: "Deleting dental record..." }))] }));
}
