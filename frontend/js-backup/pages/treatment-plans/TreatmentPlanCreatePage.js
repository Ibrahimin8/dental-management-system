import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState, } from "react";
import { Link, useNavigate, } from "react-router-dom";
import appointmentApi from "../../features/appointments/appointmentApi";
import { useCreateTreatmentPlanMutation, } from "../../features/treatment-plans/treatmentPlanApi";
/**
 * ============================================================
 * INITIAL FORM
 * ============================================================
 */
const EMPTY_FORM = {
    appointmentId: "",
    name: "",
    description: "",
    status: "ACTIVE",
    totalCost: "",
};
/**
 * ============================================================
 * ERROR HELPER
 * ============================================================
 */
function getErrorMessage(error, fallback) {
    if (error instanceof Error) {
        return error.message;
    }
    if (typeof error === "object" &&
        error !== null) {
        const possibleError = error;
        const message = possibleError.message ??
            possibleError.data?.message ??
            possibleError.error;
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
 * ============================================================
 * PATIENT NAME
 * ============================================================
 */
function getPatientName(appointment) {
    const firstName = appointment.patient?.user?.firstName ??
        "";
    const lastName = appointment.patient?.user?.lastName ??
        "";
    const fullName = `${firstName} ${lastName}`.trim();
    return (fullName ||
        `Patient #${appointment.patientId}`);
}
/**
 * ============================================================
 * DENTIST NAME
 * ============================================================
 */
function getDentistName(appointment) {
    const firstName = appointment.dentist?.user?.firstName ??
        "";
    const lastName = appointment.dentist?.user?.lastName ??
        "";
    const fullName = `${firstName} ${lastName}`.trim();
    return (fullName ||
        `Dentist #${appointment.dentistId}`);
}
/**
 * ============================================================
 * APPOINTMENT DATE
 * ============================================================
 */
function formatAppointmentDate(value) {
    if (!value) {
        return "Date unavailable";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }
    return date.toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}
/**
 * ============================================================
 * APPOINTMENT STATUS STYLING
 * ============================================================
 */
function getAppointmentStatusClass(status) {
    switch (status) {
        case "SCHEDULED":
            return "bg-yellow-100 text-yellow-700";
        case "CONFIRMED":
            return "bg-green-100 text-green-700";
        case "CHECKED_IN":
            return "bg-blue-100 text-blue-700";
        case "COMPLETED":
            return "bg-gray-100 text-gray-700";
        case "CANCELLED":
            return "bg-red-100 text-red-700";
        case "NO_SHOW":
            return "bg-red-100 text-red-700";
        default:
            return "bg-gray-100 text-gray-700";
    }
}
/**
 * ============================================================
 * COMPONENT
 * ============================================================
 */
export default function TreatmentPlanCreatePage() {
    const navigate = useNavigate();
    /**
     * ==========================================================
     * CREATE MUTATION
     * ==========================================================
     */
    const [createTreatmentPlan, { isLoading: isCreating, },] = useCreateTreatmentPlanMutation();
    /**
     * ==========================================================
     * STATE
     * ==========================================================
     */
    const [appointments, setAppointments,] = useState([]);
    const [loadingAppointments, setLoadingAppointments,] = useState(true);
    const [appointmentsError, setAppointmentsError,] = useState("");
    const [form, setForm,] = useState(EMPTY_FORM);
    const [formError, setFormError,] = useState("");
    /**
     * ==========================================================
     * LOAD APPOINTMENTS
     * ==========================================================
     */
    async function loadAppointments() {
        try {
            setLoadingAppointments(true);
            setAppointmentsError("");
            const data = await appointmentApi.getAll();
            setAppointments(data);
        }
        catch (error) {
            setAppointmentsError(getErrorMessage(error, "Failed to load appointments."));
        }
        finally {
            setLoadingAppointments(false);
        }
    }
    /**
     * ==========================================================
     * INITIAL LOAD
     * ==========================================================
     */
    useEffect(() => {
        loadAppointments();
    }, []);
    /**
     * ==========================================================
     * AVAILABLE APPOINTMENTS
     * ==========================================================
     *
     * Cancelled and NO_SHOW appointments cannot provide a
     * meaningful active clinical context for a new treatment plan.
     *
     * Other statuses remain available because the backend
     * determines whether the selected appointment is valid.
     */
    const availableAppointments = useMemo(() => {
        return appointments.filter((appointment) => appointment.status !==
            "CANCELLED" &&
            appointment.status !==
                "NO_SHOW");
    }, [appointments]);
    /**
     * ==========================================================
     * SELECTED APPOINTMENT
     * ==========================================================
     */
    const selectedAppointment = useMemo(() => {
        if (!form.appointmentId) {
            return null;
        }
        const id = Number(form.appointmentId);
        return (appointments.find((appointment) => appointment.id === id) ?? null);
    }, [
        appointments,
        form.appointmentId,
    ]);
    /**
     * ==========================================================
     * FIELD UPDATE
     * ==========================================================
     */
    function updateField(field, value) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
        setFormError("");
    }
    /**
     * ==========================================================
     * RESET FORM
     * ==========================================================
     */
    function resetForm() {
        setForm(EMPTY_FORM);
        setFormError("");
    }
    /**
     * ==========================================================
     * CREATE TREATMENT PLAN
     * ==========================================================
     */
    async function handleSubmit(event) {
        event.preventDefault();
        setFormError("");
        /**
         * --------------------------------------------------------
         * Validate appointment
         * --------------------------------------------------------
         */
        if (!form.appointmentId) {
            setFormError("Please select an appointment.");
            return;
        }
        const appointmentId = Number(form.appointmentId);
        if (!Number.isInteger(appointmentId) ||
            appointmentId <= 0) {
            setFormError("Please select a valid appointment.");
            return;
        }
        /**
         * --------------------------------------------------------
         * Validate selected appointment
         * --------------------------------------------------------
         */
        const appointment = appointments.find((item) => item.id === appointmentId);
        if (!appointment) {
            setFormError("The selected appointment could not be found.");
            return;
        }
        /**
         * --------------------------------------------------------
         * Validate appointment status
         * --------------------------------------------------------
         */
        if (appointment.status ===
            "CANCELLED" ||
            appointment.status ===
                "NO_SHOW") {
            setFormError("A treatment plan cannot be created from a cancelled or no-show appointment.");
            return;
        }
        /**
         * --------------------------------------------------------
         * Validate name
         * --------------------------------------------------------
         */
        const name = form.name.trim();
        if (!name) {
            setFormError("Treatment plan name is required.");
            return;
        }
        /**
         * --------------------------------------------------------
         * Validate total cost
         * --------------------------------------------------------
         */
        let totalCost;
        if (form.totalCost.trim()) {
            totalCost =
                Number(form.totalCost);
            if (!Number.isFinite(totalCost) ||
                totalCost < 0) {
                setFormError("Total cost must be a valid non-negative number.");
                return;
            }
        }
        /**
         * --------------------------------------------------------
         * Build backend payload
         * --------------------------------------------------------
         *
         * The patient ID comes directly from the selected
         * appointment.
         *
         * This keeps the Treatment Plan aligned with:
         *
         * Appointment
         *      ↓
         * Treatment Plan
         */
        const payload = {
            appointmentId,
            patientId: appointment.patientId,
            name,
            description: form.description.trim() ||
                undefined,
            status: form.status,
            totalCost,
        };
        /**
         * --------------------------------------------------------
         * Send request
         * --------------------------------------------------------
         */
        try {
            const created = await createTreatmentPlan(payload).unwrap();
            /**
             * Go to the newly created treatment
             * plan details page.
             */
            navigate(`/treatment-plans/${created.id}`);
        }
        catch (error) {
            setFormError(getErrorMessage(error, "Failed to create treatment plan."));
        }
    }
    /**
     * ==========================================================
     * LOADING STATE
     * ==========================================================
     */
    if (loadingAppointments) {
        return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm", children: [_jsx(Link, { to: "/treatment-plans", className: "text-gray-500 hover:text-gray-900", children: "Treatment Plans" }), _jsx("span", { className: "text-gray-400", children: "/" }), _jsx("span", { className: "text-gray-700", children: "Create" })] }), _jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Create Treatment Plan" })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm", children: [_jsx("div", { className: "mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" }), _jsx("p", { className: "mt-4 text-sm text-gray-500", children: "Loading appointments..." })] })] }));
    }
    /**
     * ==========================================================
     * RENDER
     * ==========================================================
     */
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { className: "flex flex-col gap-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm", children: [_jsx(Link, { to: "/treatment-plans", className: "text-gray-500 transition hover:text-gray-900", children: "Treatment Plans" }), _jsx("span", { className: "text-gray-400", children: "/" }), _jsx("span", { className: "text-gray-700", children: "Create" })] }), _jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900", children: "Create Treatment Plan" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Create a treatment plan from an existing patient appointment." })] }), _jsx(Link, { to: "/treatment-plans", className: "inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50", children: "\u2190 Back to Treatment Plans" })] }), appointmentsError && (_jsxs("div", { role: "alert", className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: [_jsx("p", { className: "font-semibold", children: "Unable to load appointments" }), _jsx("p", { className: "mt-1", children: appointmentsError }), _jsx("button", { type: "button", onClick: loadAppointments, className: "mt-3 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700", children: "Try Again" })] })), !appointmentsError &&
                availableAppointments.length ===
                    0 && (_jsxs("div", { className: "rounded-xl border border-yellow-200 bg-yellow-50 p-6", children: [_jsx("h2", { className: "text-base font-semibold text-yellow-800", children: "No usable appointments found" }), _jsx("p", { className: "mt-2 text-sm text-yellow-700", children: "Create or schedule an appointment before creating a treatment plan." }), _jsx(Link, { to: "/appointments", className: "mt-4 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700", children: "Go to Appointments" })] })), availableAppointments.length >
                0 && (_jsxs("div", { className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsxs("div", { className: "border-b border-gray-200 px-6 py-5", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Treatment Plan Information" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Select the clinical appointment first. The patient is determined automatically from that appointment." })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-6 p-6", children: [formError && (_jsxs("div", { role: "alert", className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: [_jsx("p", { className: "font-semibold", children: "Unable to create treatment plan" }), _jsx("p", { className: "mt-1", children: formError })] })), _jsxs("div", { children: [_jsxs("label", { htmlFor: "treatment-plan-appointment", className: "mb-2 block text-sm font-medium text-gray-700", children: ["Appointment", _jsx("span", { className: "ml-1 text-red-500", children: "*" })] }), _jsxs("select", { id: "treatment-plan-appointment", value: form.appointmentId, onChange: (event) => updateField("appointmentId", event.target.value), disabled: isCreating, required: true, className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100", children: [_jsx("option", { value: "", children: "Select appointment" }), availableAppointments.map((appointment) => {
                                                const patientName = getPatientName(appointment);
                                                const dentistName = getDentistName(appointment);
                                                return (_jsxs("option", { value: appointment.id, children: ["#", appointment.id, " \u2014", " ", formatAppointmentDate(appointment.date), " ", "\u2014", " ", patientName, " ", "\u2014 Dr.", " ", dentistName] }, appointment.id));
                                            })] }), _jsx("p", { className: "mt-1.5 text-xs text-gray-500", children: "The selected appointment establishes the clinical patient relationship." })] }), selectedAppointment && (_jsxs("div", { className: "rounded-xl border border-blue-200 bg-blue-50 p-5", children: [_jsxs("div", { className: "flex items-start justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-base font-semibold text-blue-900", children: "Selected Appointment" }), _jsxs("p", { className: "mt-1 text-sm text-blue-700", children: ["Appointment #", selectedAppointment.id] })] }), _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-medium ${getAppointmentStatusClass(selectedAppointment.status)}`, children: selectedAppointment.status })] }), _jsxs("div", { className: "mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-blue-600", children: "Patient" }), _jsx("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: getPatientName(selectedAppointment) }), selectedAppointment
                                                        .patient
                                                        ?.patientNumber && (_jsx("p", { className: "mt-1 text-xs text-gray-500", children: selectedAppointment
                                                            .patient
                                                            .patientNumber }))] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-blue-600", children: "Dentist" }), _jsxs("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: ["Dr.", " ", getDentistName(selectedAppointment)] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-blue-600", children: "Date & Time" }), _jsx("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: formatAppointmentDate(selectedAppointment.date) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-blue-600", children: "Reason" }), _jsx("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: selectedAppointment
                                                            .reason?.trim()
                                                            ||
                                                                "No reason provided" })] })] })] })), _jsxs("div", { children: [_jsx("label", { htmlFor: "treatment-plan-patient", className: "mb-2 block text-sm font-medium text-gray-700", children: "Patient" }), _jsx("input", { id: "treatment-plan-patient", type: "text", value: selectedAppointment
                                            ? `${getPatientName(selectedAppointment)} ${selectedAppointment
                                                .patient
                                                ?.patientNumber
                                                ? `(${selectedAppointment.patient.patientNumber})`
                                                : ""}`
                                            : "", placeholder: "Patient will be determined from the appointment", readOnly: true, disabled: true, className: "w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-700" }), _jsx("p", { className: "mt-1.5 text-xs text-gray-500", children: "Patient is read-only because it comes from the selected appointment." })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "treatment-plan-name", className: "mb-2 block text-sm font-medium text-gray-700", children: ["Treatment Plan Name", _jsx("span", { className: "ml-1 text-red-500", children: "*" })] }), _jsx("input", { id: "treatment-plan-name", type: "text", value: form.name, onChange: (event) => updateField("name", event.target.value), disabled: isCreating, required: true, maxLength: 150, placeholder: "e.g. Root Canal Treatment Plan", className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "treatment-plan-description", className: "mb-2 block text-sm font-medium text-gray-700", children: "Description" }), _jsx("textarea", { id: "treatment-plan-description", value: form.description, onChange: (event) => updateField("description", event.target.value), disabled: isCreating, rows: 5, placeholder: "Describe the planned treatment, stages, or clinical goals...", className: "w-full resize-none rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100" })] }), _jsxs("div", { className: "grid grid-cols-1 gap-5 md:grid-cols-2", children: [_jsxs("div", { children: [_jsxs("label", { htmlFor: "treatment-plan-status", className: "mb-2 block text-sm font-medium text-gray-700", children: ["Status", _jsx("span", { className: "ml-1 text-red-500", children: "*" })] }), _jsxs("select", { id: "treatment-plan-status", value: form.status, onChange: (event) => updateField("status", event.target
                                                    .value), disabled: isCreating, required: true, className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100", children: [_jsx("option", { value: "ACTIVE", children: "Active" }), _jsx("option", { value: "COMPLETED", children: "Completed" }), _jsx("option", { value: "CANCELLED", children: "Cancelled" })] })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "treatment-plan-total-cost", className: "mb-2 block text-sm font-medium text-gray-700", children: "Total Cost" }), _jsxs("div", { className: "relative", children: [_jsx("input", { id: "treatment-plan-total-cost", type: "number", min: "0", step: "0.01", value: form.totalCost, onChange: (event) => updateField("totalCost", event.target
                                                            .value), disabled: isCreating, placeholder: "0.00", className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 pr-16 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100" }), _jsx("span", { className: "pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-gray-500", children: "ETB" })] }), _jsx("p", { className: "mt-1.5 text-xs text-gray-500", children: "This amount is used as the treatment plan budget." })] })] }), _jsxs("div", { className: "flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end", children: [_jsx("button", { type: "button", onClick: () => navigate("/treatment-plans"), disabled: isCreating, className: "rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50", children: "Cancel" }), _jsx("button", { type: "button", onClick: resetForm, disabled: isCreating, className: "rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50", children: "Reset" }), _jsx("button", { type: "submit", disabled: isCreating ||
                                            !selectedAppointment, className: "rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: isCreating
                                            ? "Creating..."
                                            : "Create Treatment Plan" })] })] })] }))] }));
}
