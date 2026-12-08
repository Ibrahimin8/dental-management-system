import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState, } from "react";
import { Link, useNavigate, } from "react-router-dom";
import appointmentApi from "../../features/appointments/appointmentApi";
import dentalRecordApi from "../../features/dental-records/dentalRecordApi";
import { useCreateDiagnosisMutation, } from "../../features/diagnoses/diagnosisApi";
import { getApiErrorMessage, } from "../../utils/apiError";
export default function DiagnosisCreatePage() {
    const navigate = useNavigate();
    const [createDiagnosis, { isLoading: isCreating, },] = useCreateDiagnosisMutation();
    const [appointments, setAppointments,] = useState([]);
    const [appointmentsLoading, setAppointmentsLoading,] = useState(true);
    const [appointmentId, setAppointmentId,] = useState("");
    const [dentalRecords, setDentalRecords,] = useState([]);
    const [recordsLoading, setRecordsLoading,] = useState(false);
    const [dentalRecordId, setDentalRecordId,] = useState("");
    const [code, setCode] = useState("");
    const [description, setDescription,] = useState("");
    const [notes, setNotes] = useState("");
    const [error, setError] = useState("");
    useEffect(() => {
        let cancelled = false;
        const loadAppointments = async () => {
            try {
                setAppointmentsLoading(true);
                setError("");
                const result = await appointmentApi.getAll();
                if (!cancelled) {
                    setAppointments(result);
                }
            }
            catch (err) {
                if (!cancelled) {
                    setError(getApiErrorMessage(err, "Failed to load appointments."));
                }
            }
            finally {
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
    const selectedAppointment = useMemo(() => {
        if (!appointmentId) {
            return null;
        }
        return (appointments.find((appointment) => appointment.id ===
            Number(appointmentId)) ?? null);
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
        const loadRecords = async () => {
            try {
                setRecordsLoading(true);
                setError("");
                const records = await dentalRecordApi.getByPatient(selectedAppointment.patientId);
                if (!cancelled) {
                    setDentalRecords(records.filter((record) => record.appointmentId ===
                        selectedAppointment.id));
                }
            }
            catch (err) {
                if (!cancelled) {
                    setError(getApiErrorMessage(err, "Failed to load dental records."));
                }
            }
            finally {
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
    const getAppointmentLabel = (appointment) => {
        const patientName = appointment.patient?.user
            ? `${appointment.patient.user.firstName} ${appointment.patient.user.lastName}`
            : `Patient #${appointment.patientId}`;
        const date = new Date(appointment.date).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
        return `${date} â€” ${patientName}`;
    };
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        if (!selectedAppointment) {
            setError("Please select an appointment.");
            return;
        }
        if (!code.trim()) {
            setError("Please enter a diagnosis code.");
            return;
        }
        if (!description.trim()) {
            setError("Please enter a diagnosis description.");
            return;
        }
        const payload = {
            appointmentId: selectedAppointment.id,
            patientId: selectedAppointment.patientId,
            ...(dentalRecordId
                ? {
                    dentalRecordId: Number(dentalRecordId),
                }
                : {}),
            code: code.trim(),
            description: description.trim(),
            ...(notes.trim()
                ? {
                    notes: notes.trim(),
                }
                : {}),
        };
        try {
            const result = await createDiagnosis(payload).unwrap();
            navigate(`/diagnoses/${result.id}`);
        }
        catch (err) {
            setError(getApiErrorMessage(err, "Failed to create diagnosis."));
        }
    };
    return (_jsxs("div", { className: "mx-auto max-w-3xl space-y-6 p-6", children: [_jsxs("div", { children: [_jsx(Link, { to: "/diagnoses", className: "text-sm text-blue-600 hover:underline", children: "\u00E2\u2020\u0090 Diagnoses" }), _jsx("h1", { className: "mt-2 text-2xl font-bold text-gray-900", children: "Create Diagnosis" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Record a diagnosis for a specific appointment." })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-6 rounded-xl border bg-white p-6 shadow-sm", children: [error && (_jsx("div", { className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: error })), _jsxs("div", { children: [_jsx("label", { htmlFor: "appointment", className: "mb-2 block text-sm font-medium text-gray-700", children: "Appointment" }), _jsxs("select", { id: "appointment", value: appointmentId, onChange: (event) => setAppointmentId(event.target.value), disabled: appointmentsLoading, className: "w-full rounded-lg border border-gray-300 px-3 py-2", required: true, children: [_jsx("option", { value: "", children: appointmentsLoading
                                            ? "Loading appointments..."
                                            : "Select appointment" }), appointments.map((appointment) => (_jsx("option", { value: appointment.id, children: getAppointmentLabel(appointment) }, appointment.id)))] }), _jsx("p", { className: "mt-1 text-xs text-gray-500", children: "The diagnosis will be linked to this appointment's patient and dentist." })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "dentalRecord", className: "mb-2 block text-sm font-medium text-gray-700", children: "Dental Record" }), _jsxs("select", { id: "dentalRecord", value: dentalRecordId, onChange: (event) => setDentalRecordId(event.target.value), disabled: !selectedAppointment ||
                                    recordsLoading, className: "w-full rounded-lg border border-gray-300 px-3 py-2", children: [_jsx("option", { value: "", children: !selectedAppointment
                                            ? "Select appointment first"
                                            : recordsLoading
                                                ? "Loading dental records..."
                                                : dentalRecords.length ===
                                                    0
                                                    ? "No dental records for this appointment"
                                                    : "No dental record" }), dentalRecords.map((record) => (_jsxs("option", { value: record.id, children: ["Record #", record.id, record.toothNumber
                                                ? ` â€” Tooth ${record.toothNumber}`
                                                : ""] }, record.id)))] }), _jsx("p", { className: "mt-1 text-xs text-gray-500", children: "Optional. Only dental records from the selected appointment are shown." })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "code", className: "mb-2 block text-sm font-medium text-gray-700", children: "Diagnosis Code" }), _jsx("input", { id: "code", type: "text", value: code, onChange: (event) => setCode(event.target.value), placeholder: "e.g. K02.1", className: "w-full rounded-lg border border-gray-300 px-3 py-2", required: true })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "description", className: "mb-2 block text-sm font-medium text-gray-700", children: "Description" }), _jsx("textarea", { id: "description", value: description, onChange: (event) => setDescription(event.target.value), rows: 3, placeholder: "e.g. Dental caries of dentin on tooth #14", className: "w-full rounded-lg border border-gray-300 px-3 py-2", required: true })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "notes", className: "mb-2 block text-sm font-medium text-gray-700", children: "Notes" }), _jsx("textarea", { id: "notes", value: notes, onChange: (event) => setNotes(event.target.value), rows: 3, placeholder: "Clinical notes or treatment recommendations...", className: "w-full rounded-lg border border-gray-300 px-3 py-2" })] }), _jsxs("div", { className: "flex justify-end gap-3 border-t pt-6", children: [_jsx(Link, { to: "/diagnoses", className: "rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50", children: "Cancel" }), _jsx("button", { type: "submit", disabled: isCreating ||
                                    appointmentsLoading, className: "rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: isCreating
                                    ? "Creating..."
                                    : "Create Diagnosis" })] })] })] }));
}
