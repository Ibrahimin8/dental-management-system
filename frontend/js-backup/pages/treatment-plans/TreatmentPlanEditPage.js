import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, } from "react-router-dom";
import { useGetTreatmentPlanQuery, useUpdateTreatmentPlanMutation, } from "../../features/treatment-plans/treatmentPlanApi";
const TREATMENT_PLAN_STATUSES = [
    "ACTIVE",
    "COMPLETED",
    "CANCELLED",
];
const EMPTY_FORM = {
    name: "",
    description: "",
    status: "ACTIVE",
    totalCost: "",
};
function formatDateTime(value) {
    if (!value) {
        return "Not available";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    return date.toLocaleString();
}
function getPatientName(patient) {
    if (!patient) {
        return "Not available";
    }
    const firstName = patient.user?.firstName ?? "";
    const lastName = patient.user?.lastName ?? "";
    const fullName = `${firstName} ${lastName}`.trim();
    return fullName || "Patient";
}
function getDentistName(dentist) {
    if (!dentist) {
        return "Not available";
    }
    const firstName = dentist.user?.firstName ?? "";
    const lastName = dentist.user?.lastName ?? "";
    const fullName = `${firstName} ${lastName}`.trim();
    return fullName || "Dentist";
}
function formatMoney(value) {
    if (value === null ||
        value === undefined ||
        Number.isNaN(value)) {
        return "Not specified";
    }
    return `${value.toLocaleString()} ETB`;
}
function getStatusClass(status) {
    switch (status) {
        case "ACTIVE":
            return "bg-blue-100 text-blue-700";
        case "COMPLETED":
            return "bg-green-100 text-green-700";
        case "CANCELLED":
            return "bg-red-100 text-red-700";
        default:
            return "bg-gray-100 text-gray-700";
    }
}
export default function TreatmentPlanEditPage() {
    const navigate = useNavigate();
    const { id } = useParams();
    const planId = Number(id);
    const validId = Number.isInteger(planId) && planId > 0;
    const { data: treatmentPlan, isLoading, isFetching, isError, error, refetch, } = useGetTreatmentPlanQuery(planId, {
        skip: !validId,
    });
    const [updateTreatmentPlan, { isLoading: isUpdating, },] = useUpdateTreatmentPlanMutation();
    const [form, setForm] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    /*
     * ============================================================
     * LOAD EXISTING TREATMENT PLAN
     * ============================================================
     *
     * Appointment and patient are intentionally read-only.
     * They are not part of UpdateTreatmentPlanPayload.
     */
    useEffect(() => {
        if (!treatmentPlan) {
            return;
        }
        setForm({
            name: treatmentPlan.name ?? "",
            description: treatmentPlan.description ?? "",
            status: treatmentPlan.status ?? "ACTIVE",
            totalCost: treatmentPlan.totalCost !== null &&
                treatmentPlan.totalCost !== undefined
                ? String(treatmentPlan.totalCost)
                : "",
        });
        setFormError("");
        setSuccessMessage("");
    }, [treatmentPlan]);
    /*
     * ============================================================
     * FIELD UPDATE
     * ============================================================
     */
    const setField = (field, value) => {
        setForm((current) => ({
            ...current,
            [field]: value,
        }));
    };
    /*
     * ============================================================
     * SUBMIT
     * ============================================================
     */
    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");
        setSuccessMessage("");
        /*
         * Make sure a valid treatment plan was loaded.
         */
        if (!validId || !treatmentPlan) {
            setFormError("Treatment plan could not be loaded.");
            return;
        }
        /*
         * Clean user input.
         */
        const name = form.name.trim();
        const description = form.description.trim();
        /*
         * Validate name.
         */
        if (!name) {
            setFormError("Treatment plan name is required.");
            return;
        }
        /*
         * Validate total cost.
         *
         * Empty value means no new totalCost will be
         * sent in the update payload.
         */
        let totalCost;
        if (form.totalCost.trim()) {
            const parsedTotalCost = Number(form.totalCost);
            if (Number.isNaN(parsedTotalCost) ||
                parsedTotalCost < 0) {
                setFormError("Total cost must be a valid non-negative number.");
                return;
            }
            totalCost = parsedTotalCost;
        }
        /*
         * Build the update payload.
         *
         * IMPORTANT:
         * appointmentId and patientId are intentionally
         * NOT included because they are not editable.
         */
        const payload = {
            name,
            description: description || undefined,
            status: form.status,
            ...(totalCost !== undefined
                ? { totalCost }
                : {}),
        };
        try {
            await updateTreatmentPlan({
                id: planId,
                body: payload,
            }).unwrap();
            setSuccessMessage("Treatment plan updated successfully.");
            /*
             * Refresh the treatment plan so that the page
             * displays the updated backend data.
             */
            await refetch();
            /*
             * Return to the details page.
             */
            window.setTimeout(() => {
                navigate(`/treatment-plans/${planId}`);
            }, 700);
        }
        catch (err) {
            if (err &&
                typeof err === "object" &&
                "data" in err) {
                const apiError = err;
                if (apiError.data?.message) {
                    setFormError(apiError.data.message);
                    return;
                }
            }
            if (err instanceof Error &&
                err.message) {
                setFormError(err.message);
                return;
            }
            setFormError("Failed to update treatment plan.");
        }
    };
    /*
     * ============================================================
     * INVALID ID
     * ============================================================
     */
    if (!validId) {
        return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm", children: [_jsx(Link, { to: "/treatment-plans", className: "text-gray-500 transition-colors hover:text-gray-900", children: "Treatment Plans" }), _jsx("span", { className: "text-gray-400", children: "/" }), _jsx("span", { className: "text-gray-700", children: "Edit" })] }), _jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900", children: "Edit Treatment Plan" })] }), _jsxs("div", { role: "alert", className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: [_jsx("p", { className: "font-semibold", children: "Invalid Treatment Plan" }), _jsx("p", { className: "mt-1", children: "The treatment plan ID is not valid." })] }), _jsx(Link, { to: "/treatment-plans", className: "inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50", children: "\u2190 Back to Treatment Plans" })] }));
    }
    /*
     * ============================================================
     * LOADING
     * ============================================================
     */
    if (isLoading) {
        return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("div", { className: "mb-2 h-4 w-48 animate-pulse rounded bg-gray-200" }), _jsx("div", { className: "h-8 w-72 animate-pulse rounded bg-gray-200" }), _jsx("div", { className: "mt-2 h-4 w-96 max-w-full animate-pulse rounded bg-gray-200" })] }), _jsx("div", { className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm", children: _jsxs("div", { className: "space-y-6 p-6", children: [_jsx("div", { className: "h-10 animate-pulse rounded bg-gray-100" }), _jsx("div", { className: "h-32 animate-pulse rounded bg-gray-100" }), _jsx("div", { className: "h-10 animate-pulse rounded bg-gray-100" }), _jsx("div", { className: "h-10 animate-pulse rounded bg-gray-100" })] }) })] }));
    }
    /*
     * ============================================================
     * ERROR
     * ============================================================
     */
    if (isError || !treatmentPlan) {
        let errorMessage = "Unable to load the treatment plan.";
        if (error &&
            typeof error === "object" &&
            "data" in error) {
            const apiError = error;
            if (apiError.data?.message) {
                errorMessage =
                    apiError.data.message;
            }
        }
        return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm", children: [_jsx(Link, { to: "/treatment-plans", className: "text-gray-500 transition-colors hover:text-gray-900", children: "Treatment Plans" }), _jsx("span", { className: "text-gray-400", children: "/" }), _jsx("span", { className: "text-gray-700", children: "Edit" })] }), _jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900", children: "Edit Treatment Plan" })] }), _jsxs("div", { role: "alert", className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: [_jsx("p", { className: "font-semibold", children: "Unable to Load Treatment Plan" }), _jsx("p", { className: "mt-1", children: errorMessage })] }), _jsxs("div", { className: "flex flex-wrap gap-3", children: [_jsx("button", { type: "button", onClick: () => refetch(), className: "inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700", children: "Try Again" }), _jsx(Link, { to: "/treatment-plans", className: "inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50", children: "\u2190 Back to Treatment Plans" })] })] }));
    }
    /*
     * ============================================================
     * DERIVED DATA
     * ============================================================
     */
    const appointment = treatmentPlan.appointment;
    const patient = treatmentPlan.patient ??
        appointment?.patient;
    const dentist = appointment?.dentist;
    /*
     * ============================================================
     * PAGE
     * ============================================================
     */
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between", children: [_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm", children: [_jsx(Link, { to: "/treatment-plans", className: "text-gray-500 transition-colors hover:text-gray-900", children: "Treatment Plans" }), _jsx("span", { className: "text-gray-400", children: "/" }), _jsxs(Link, { to: `/treatment-plans/${planId}`, className: "text-gray-500 transition-colors hover:text-gray-900", children: ["#", planId] }), _jsx("span", { className: "text-gray-400", children: "/" }), _jsx("span", { className: "text-gray-700", children: "Edit" })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900", children: "Edit Treatment Plan" }), _jsx("span", { className: `inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(treatmentPlan.status)}`, children: treatmentPlan.status })] }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Update the treatment plan information without changing its source appointment or patient." })] }), _jsx("div", { className: "flex flex-wrap gap-3", children: _jsx(Link, { to: `/treatment-plans/${planId}`, className: "inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50", children: "\u2190 Back to Details" }) })] }), successMessage && (_jsxs("div", { role: "status", className: "rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700", children: [_jsx("p", { className: "font-semibold", children: "Update Successful" }), _jsx("p", { className: "mt-1", children: successMessage }), _jsx("p", { className: "mt-1 text-xs", children: "Redirecting to treatment plan details..." })] })), formError && (_jsxs("div", { role: "alert", className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: [_jsx("p", { className: "font-semibold", children: "Unable to Update Treatment Plan" }), _jsx("p", { className: "mt-1", children: formError })] })), _jsxs("div", { className: "overflow-hidden rounded-xl border border-blue-200 bg-blue-50 shadow-sm", children: [_jsx("div", { className: "border-b border-blue-200 px-6 py-5", children: _jsxs("div", { className: "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Source Appointment" }), _jsx("p", { className: "mt-1 text-sm text-gray-600", children: "The treatment plan remains linked to this appointment." })] }), _jsxs("span", { className: "inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-700", children: ["Appointment #", treatmentPlan.appointmentId] })] }) }), _jsxs("div", { className: "grid grid-cols-1 gap-5 p-6 md:grid-cols-2 lg:grid-cols-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Appointment ID" }), _jsxs("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: ["#", treatmentPlan.appointmentId] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Patient" }), _jsx("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: getPatientName(patient) }), patient?.patientNumber && (_jsx("p", { className: "mt-1 text-xs text-gray-500", children: patient.patientNumber }))] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Dentist" }), _jsx("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: getDentistName(dentist) }), appointment?.dentistId && (_jsxs("p", { className: "mt-1 text-xs text-gray-500", children: ["Dentist ID: ", appointment.dentistId] }))] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Appointment Date" }), _jsx("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: formatDateTime(appointment?.date) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Duration" }), _jsx("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: appointment?.duration
                                            ? `${appointment.duration} minutes`
                                            : "Not available" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Reason" }), _jsx("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: appointment?.reason ||
                                            "Not specified" })] })] })] }), _jsxs("form", { onSubmit: handleSubmit, className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsxs("div", { className: "border-b border-gray-200 px-6 py-5", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Treatment Plan Information" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Update the editable treatment plan fields below." })] }), _jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "patient", className: "mb-2 block text-sm font-medium text-gray-700", children: "Patient" }), _jsx("input", { id: "patient", type: "text", value: getPatientName(patient), readOnly: true, disabled: true, className: "w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-700" }), _jsx("p", { className: "mt-1.5 text-xs text-gray-500", children: "Patient cannot be changed after the treatment plan is created." })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "appointment", className: "mb-2 block text-sm font-medium text-gray-700", children: "Source Appointment" }), _jsx("input", { id: "appointment", type: "text", value: appointment
                                            ? `Appointment #${appointment.id} — ${formatDateTime(appointment.date)}`
                                            : `Appointment #${treatmentPlan.appointmentId}`, readOnly: true, disabled: true, className: "w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-700" }), _jsx("p", { className: "mt-1.5 text-xs text-gray-500", children: "The original appointment cannot be changed." })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "name", className: "mb-2 block text-sm font-medium text-gray-700", children: ["Treatment Plan Name", _jsx("span", { className: "ml-1 text-red-500", children: "*" })] }), _jsx("input", { id: "name", name: "name", type: "text", value: form.name, onChange: (event) => setField("name", event.target.value), placeholder: "Enter treatment plan name", required: true, disabled: isUpdating, className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "description", className: "mb-2 block text-sm font-medium text-gray-700", children: "Description" }), _jsx("textarea", { id: "description", name: "description", value: form.description, onChange: (event) => setField("description", event.target.value), placeholder: "Enter treatment plan description", rows: 5, disabled: isUpdating, className: "w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100" }), _jsx("p", { className: "mt-1.5 text-xs text-gray-500", children: "Provide a clear description of the planned treatment." })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "status", className: "mb-2 block text-sm font-medium text-gray-700", children: ["Treatment Plan Status", _jsx("span", { className: "ml-1 text-red-500", children: "*" })] }), _jsx("select", { id: "status", name: "status", value: form.status, onChange: (event) => setField("status", event.target
                                            .value), required: true, disabled: isUpdating, className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100", children: TREATMENT_PLAN_STATUSES.map((status) => (_jsx("option", { value: status, children: status }, status))) })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "totalCost", className: "mb-2 block text-sm font-medium text-gray-700", children: "Total Treatment Plan Cost" }), _jsxs("div", { className: "relative", children: [_jsx("input", { id: "totalCost", name: "totalCost", type: "number", min: "0", step: "0.01", value: form.totalCost, onChange: (event) => setField("totalCost", event.target.value), placeholder: "0.00", disabled: isUpdating, className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 pr-16 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100" }), _jsx("span", { className: "pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-gray-500", children: "ETB" })] }), _jsxs("div", { className: "mt-2 rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-600", children: ["Current backend value:", " ", _jsx("span", { className: "font-semibold text-gray-900", children: formatMoney(treatmentPlan.totalCost) })] })] }), _jsxs("div", { className: "rounded-lg border border-gray-200 bg-gray-50 p-4", children: [_jsx("h3", { className: "text-sm font-semibold text-gray-900", children: "Relationship Summary" }), _jsxs("div", { className: "mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-500", children: "Treatment Plan ID" }), _jsxs("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: ["#", treatmentPlan.id] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-500", children: "Appointment ID" }), _jsxs("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: ["#", treatmentPlan.appointmentId] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-500", children: "Patient ID" }), _jsxs("p", { className: "mt-1 text-sm font-semibold text-gray-900", children: ["#", treatmentPlan.patientId] })] })] })] })] }), _jsxs("div", { className: "flex flex-col-reverse gap-3 border-t border-gray-200 px-6 py-5 sm:flex-row sm:justify-end", children: [_jsx(Link, { to: `/treatment-plans/${planId}`, className: "inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50", children: "Cancel" }), _jsx("button", { type: "submit", disabled: isUpdating || isFetching, className: "inline-flex h-10 min-w-[180px] items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", children: isUpdating ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" }), "Updating..."] })) : ("Update Treatment Plan") })] })] })] }));
}
