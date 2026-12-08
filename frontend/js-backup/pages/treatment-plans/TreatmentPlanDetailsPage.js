import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useNavigate, useParams, } from "react-router-dom";
import { useGetTreatmentPlanQuery, } from "../../features/treatment-plans/treatmentPlanApi";
import TreatmentPlanBudgetCard from "../../features/treatment-plans/TreatmentPlanBudgetCard";
import TreatmentPlanBillingBudgetCard from "../../features/treatment-plans/TreatmentPlanBillingBudgetCard";
/**
 * ============================================================
 * FORMAT DATE
 * ============================================================
 */
function formatDate(value) {
    if (!value) {
        return "Not available";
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
 * PATIENT NAME
 * ============================================================
 */
function getPatientName(plan) {
    const firstName = plan.patient?.user?.firstName ?? "";
    const lastName = plan.patient?.user?.lastName ?? "";
    const fullName = `${firstName} ${lastName}`.trim();
    return (fullName ||
        `Patient #${plan.patientId}`);
}
/**
 * ============================================================
 * DENTIST NAME
 * ============================================================
 */
function getDentistName(plan) {
    const firstName = plan.appointment?.dentist?.user
        ?.firstName ?? "";
    const lastName = plan.appointment?.dentist?.user
        ?.lastName ?? "";
    const fullName = `${firstName} ${lastName}`.trim();
    return (fullName ||
        "Dentist information unavailable");
}
/**
 * ============================================================
 * STATUS CLASS
 * ============================================================
 */
function getStatusClass(status) {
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
 * TREATMENT PLAN STATUS CLASS
 * ============================================================
 */
function getPlanStatusClass(status) {
    switch (status) {
        case "ACTIVE":
            return "bg-green-100 text-green-700";
        case "COMPLETED":
            return "bg-blue-100 text-blue-700";
        case "CANCELLED":
            return "bg-red-100 text-red-700";
        default:
            return "bg-gray-100 text-gray-700";
    }
}
/**
 * ============================================================
 * TREATMENT STATUS CLASS
 * ============================================================
 */
function getTreatmentStatusClass(status) {
    switch (status) {
        case "PLANNED":
            return "bg-yellow-100 text-yellow-700";
        case "IN_PROGRESS":
            return "bg-blue-100 text-blue-700";
        case "COMPLETED":
            return "bg-green-100 text-green-700";
        case "CANCELLED":
            return "bg-red-100 text-red-700";
        default:
            return "bg-gray-100 text-gray-700";
    }
}
/**
 * ============================================================
 * TREATMENT COST
 * ============================================================
 */
function getTreatmentCost(treatment) {
    const cost = Number(treatment.cost);
    return Number.isFinite(cost)
        ? cost
        : 0;
}
/**
 * ============================================================
 * ERROR HELPER
 * ============================================================
 */
function getErrorMessage(error) {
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
    return "Unable to load treatment plan.";
}
/**
 * ============================================================
 * COMPONENT
 * ============================================================
 */
export default function TreatmentPlanDetailsPage() {
    const navigate = useNavigate();
    const { id } = useParams();
    /**
     * ----------------------------------------------------------
     * Validate route ID
     * ----------------------------------------------------------
     */
    const planId = Number(id);
    const validId = Number.isInteger(planId) &&
        planId > 0;
    /**
     * ----------------------------------------------------------
     * Load treatment plan
     * ----------------------------------------------------------
     */
    const { data: plan, isLoading, isError, error, refetch, isFetching, } = useGetTreatmentPlanQuery(planId, {
        skip: !validId,
    });
    /**
     * ==========================================================
     * INVALID ID
     * ==========================================================
     */
    if (!validId) {
        return (_jsx("div", { className: "space-y-6 p-6", children: _jsxs("div", { className: "rounded-xl border border-red-200 bg-red-50 p-6", children: [_jsx("h1", { className: "text-xl font-semibold text-red-800", children: "Invalid Treatment Plan" }), _jsx("p", { className: "mt-2 text-sm text-red-700", children: "The treatment plan ID is not valid." }), _jsx("button", { type: "button", onClick: () => navigate("/treatment-plans"), className: "mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700", children: "Back to Treatment Plans" })] }) }));
    }
    /**
     * ==========================================================
     * LOADING
     * ==========================================================
     */
    if (isLoading) {
        return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm", children: [_jsx(Link, { to: "/treatment-plans", className: "text-gray-500 hover:text-gray-900", children: "Treatment Plans" }), _jsx("span", { className: "text-gray-400", children: "/" }), _jsx("span", { className: "text-gray-700", children: "Details" })] }), _jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Treatment Plan" })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm", children: [_jsx("div", { className: "mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" }), _jsx("p", { className: "mt-4 text-sm text-gray-500", children: "Loading treatment plan..." })] })] }));
    }
    /**
     * ==========================================================
     * ERROR
     * ==========================================================
     */
    if (isError || !plan) {
        return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm", children: [_jsx(Link, { to: "/treatment-plans", className: "text-gray-500 hover:text-gray-900", children: "Treatment Plans" }), _jsx("span", { className: "text-gray-400", children: "/" }), _jsx("span", { className: "text-gray-700", children: "Details" })] }), _jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Treatment Plan" })] }), _jsxs("div", { className: "rounded-xl border border-red-200 bg-red-50 p-6", children: [_jsx("h2", { className: "text-base font-semibold text-red-800", children: "Unable to load treatment plan" }), _jsx("p", { className: "mt-2 text-sm text-red-700", children: getErrorMessage(error) }), _jsxs("div", { className: "mt-4 flex gap-3", children: [_jsx("button", { type: "button", onClick: () => refetch(), disabled: isFetching, className: "rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50", children: isFetching
                                        ? "Retrying..."
                                        : "Try Again" }), _jsx(Link, { to: "/treatment-plans", className: "rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50", children: "Back" })] })] })] }));
    }
    /**
     * ==========================================================
     * DATA
     * ==========================================================
     */
    const patientName = getPatientName(plan);
    const dentistName = getDentistName(plan);
    const appointment = plan.appointment;
    const treatments = plan.treatments ?? [];
    const totalTreatmentCost = treatments.reduce((total, treatment) => total +
        getTreatmentCost(treatment), 0);
    /**
     * ==========================================================
     * RENDER
     * ==========================================================
     */
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { className: "flex flex-col gap-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm", children: [_jsx(Link, { to: "/treatment-plans", className: "text-gray-500 transition hover:text-gray-900", children: "Treatment Plans" }), _jsx("span", { className: "text-gray-400", children: "/" }), _jsx("span", { className: "text-gray-700", children: plan.name })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900", children: plan.name }), _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-medium ${getPlanStatusClass(plan.status)}`, children: plan.status })] }), _jsxs("p", { className: "mt-1 text-sm text-gray-500", children: ["Treatment Plan #", plan.id] })] }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx("button", { type: "button", onClick: () => refetch(), disabled: isFetching, className: "rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50", children: isFetching
                                    ? "Refreshing..."
                                    : "Refresh" }), _jsx(Link, { to: `/treatment-plans/${plan.id}/edit`, className: "rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700", children: "Edit Plan" }), _jsx(Link, { to: "/treatment-plans", className: "rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50", children: "Back" })] })] }), _jsxs("div", { className: "rounded-xl border border-blue-200 bg-blue-50 shadow-sm", children: [_jsx("div", { className: "border-b border-blue-200 px-6 py-5", children: _jsxs("div", { className: "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-lg font-semibold text-blue-900", children: "Source Appointment" }), _jsxs("p", { className: "mt-1 text-sm text-blue-700", children: ["Appointment #", plan.appointmentId] })] }), appointment?.status && (_jsx("span", { className: `w-fit rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(appointment.status)}`, children: appointment.status }))] }) }), _jsx("div", { className: "p-6", children: appointment ? (_jsxs("div", { className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-blue-600", children: "Patient" }), _jsx("p", { className: "mt-1 font-semibold text-gray-900", children: patientName }), plan.patient
                                            ?.patientNumber && (_jsx("p", { className: "mt-1 text-xs text-gray-500", children: plan.patient
                                                .patientNumber }))] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-blue-600", children: "Dentist" }), _jsxs("p", { className: "mt-1 font-semibold text-gray-900", children: ["Dr.", " ", dentistName] }), appointment.dentist
                                            ?.id && (_jsxs("p", { className: "mt-1 text-xs text-gray-500", children: ["Dentist ID:", " ", appointment
                                                    .dentist.id] }))] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-blue-600", children: "Date & Time" }), _jsx("p", { className: "mt-1 font-semibold text-gray-900", children: formatDate(appointment.date) }), _jsxs("p", { className: "mt-1 text-xs text-gray-500", children: ["Duration:", " ", appointment.duration, " ", "minutes"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-blue-600", children: "Reason" }), _jsx("p", { className: "mt-1 font-semibold text-gray-900", children: appointment.reason?.trim() ||
                                                "No reason provided" }), _jsxs("p", { className: "mt-1 text-xs text-gray-500", children: ["Type:", " ", appointment.type] })] })] })) : (_jsxs("div", { className: "rounded-lg border border-yellow-200 bg-yellow-50 p-4", children: [_jsx("p", { className: "text-sm font-medium text-yellow-800", children: "Appointment details are unavailable." }), _jsxs("p", { className: "mt-1 text-xs text-yellow-700", children: ["Appointment ID:", " ", plan.appointmentId] })] })) })] }), _jsxs("div", { className: "grid grid-cols-1 gap-6 lg:grid-cols-2", children: [_jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Patient Information" }), _jsxs("div", { className: "mt-5 space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Patient Name" }), _jsx("p", { className: "mt-1 font-medium text-gray-900", children: patientName })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Patient Number" }), _jsx("p", { className: "mt-1 font-medium text-gray-900", children: plan.patient
                                                    ?.patientNumber ||
                                                    `Patient #${plan.patientId}` })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Patient ID" }), _jsx("p", { className: "mt-1 font-medium text-gray-900", children: plan.patientId })] })] })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Plan Information" }), _jsxs("div", { className: "mt-5 space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Plan Name" }), _jsx("p", { className: "mt-1 font-medium text-gray-900", children: plan.name })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Plan ID" }), _jsx("p", { className: "mt-1 font-medium text-gray-900", children: plan.id })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Created" }), _jsx("p", { className: "mt-1 font-medium text-gray-900", children: formatDate(plan.createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Last Updated" }), _jsx("p", { className: "mt-1 font-medium text-gray-900", children: formatDate(plan.updatedAt) })] })] })] })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Treatment Plan Description" }), plan.description?.trim() ? (_jsx("p", { className: "mt-4 whitespace-pre-wrap text-sm leading-6 text-gray-700", children: plan.description })) : (_jsx("p", { className: "mt-4 text-sm italic text-gray-500", children: "No description provided." }))] }), _jsx(TreatmentPlanBudgetCard, { plan: plan }), _jsx(TreatmentPlanBillingBudgetCard, { planId: plan.id }), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-3", children: [_jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Treatments" }), _jsx("p", { className: "mt-2 text-2xl font-bold text-gray-900", children: treatments.length })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Allocated Cost" }), _jsxs("p", { className: "mt-2 text-2xl font-bold text-gray-900", children: [totalTreatmentCost.toFixed(2), " ", "ETB"] })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Plan Budget" }), _jsxs("p", { className: "mt-2 text-2xl font-bold text-gray-900", children: [(Number(plan.totalCost) || 0).toFixed(2), " ", "ETB"] })] })] }), _jsxs("div", { className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsxs("div", { className: "flex flex-col gap-3 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Treatments" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Treatments currently allocated to this treatment plan." })] }), _jsx(Link, { to: "/treatments/new", className: "inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700", children: "+ Add Treatment" })] }), treatments.length === 0 ? (_jsxs("div", { className: "p-10 text-center", children: [_jsx("h3", { className: "text-base font-semibold text-gray-900", children: "No treatments added" }), _jsx("p", { className: "mt-2 text-sm text-gray-500", children: "No treatments have been allocated to this treatment plan yet." }), _jsx(Link, { to: "/treatments/new", className: "mt-4 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700", children: "Create Treatment" })] })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-gray-200", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Treatment" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Description" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Dental Record" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Dentist ID" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Cost" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Status" }), _jsx("th", { className: "px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200 bg-white", children: treatments.map((treatment) => (_jsxs("tr", { className: "transition-colors hover:bg-gray-50", children: [_jsxs("td", { className: "px-6 py-4", children: [_jsx("p", { className: "font-medium text-gray-900", children: treatment.name }), _jsxs("p", { className: "mt-1 text-xs text-gray-500", children: ["Treatment #", treatment.id] })] }), _jsx("td", { className: "max-w-[240px] px-6 py-4", children: _jsx("p", { className: "truncate text-sm text-gray-700", children: treatment.description?.trim() ||
                                                        "No description" }) }), _jsx("td", { className: "whitespace-nowrap px-6 py-4 text-sm text-gray-700", children: treatment.dentalRecordId ??
                                                    "Not linked" }), _jsx("td", { className: "whitespace-nowrap px-6 py-4 text-sm text-gray-700", children: treatment.dentistId }), _jsxs("td", { className: "whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900", children: [getTreatmentCost(treatment).toFixed(2), " ", "ETB"] }), _jsx("td", { className: "whitespace-nowrap px-6 py-4", children: _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-medium ${getTreatmentStatusClass(treatment.status)}`, children: treatment.status ??
                                                        "UNKNOWN" }) }), _jsx("td", { className: "whitespace-nowrap px-6 py-4 text-right", children: _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx(Link, { to: `/treatments/${treatment.id}`, className: "text-sm font-medium text-blue-600 hover:text-blue-800", children: "View" }), _jsx(Link, { to: `/treatments/${treatment.id}/edit`, className: "text-sm font-medium text-indigo-600 hover:text-indigo-800", children: "Edit" })] }) })] }, treatment.id))) })] }) }))] }), _jsxs("div", { className: "flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-between", children: [_jsx(Link, { to: "/treatment-plans", className: "inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50", children: "\u2190 Back to Treatment Plans" }), _jsx(Link, { to: `/treatment-plans/${plan.id}/edit`, className: "inline-flex items-center justify-center rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700", children: "Edit Treatment Plan" })] })] }));
}
