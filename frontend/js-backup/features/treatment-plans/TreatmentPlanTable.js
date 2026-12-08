import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
import { calculateTreatmentPlanBudget, } from "./treatmentPlanBudget";
/**
 * ============================================================
 * HELPER FUNCTIONS
 * ============================================================
 */
/**
 * Get patient full name safely.
 */
function getPatientName(plan) {
    const firstName = plan.patient?.user?.firstName ?? "";
    const lastName = plan.patient?.user?.lastName ?? "";
    const fullName = `${firstName} ${lastName}`.trim();
    return (fullName ||
        `Patient #${plan.patientId}`);
}
/**
 * Format appointment date/time.
 */
function formatAppointmentDate(value) {
    if (!value) {
        return "No appointment date";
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
 * Format appointment status.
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
 * Format treatment plan status.
 */
function getTreatmentPlanStatusClass(status) {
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
 * COMPONENT
 * ============================================================
 */
export default function TreatmentPlanTable({ plans, onDelete, }) {
    /**
     * Empty state.
     */
    if (plans.length === 0) {
        return (_jsx("div", { className: "rounded-lg border bg-white p-8 text-center text-gray-500", children: "No treatment plans found." }));
    }
    return (_jsx("div", { className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm", children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-gray-200", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Plan" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Appointment" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Patient" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Budget" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Allocated" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Remaining" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500", children: "Status" }), _jsx("th", { className: "px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200 bg-white", children: plans.map((plan) => {
                            /**
                             * Calculate current budget.
                             */
                            const budget = calculateTreatmentPlanBudget(plan);
                            /**
                             * Patient name.
                             */
                            const patientName = getPatientName(plan);
                            /**
                             * Appointment information.
                             */
                            const appointment = plan.appointment;
                            const appointmentDate = formatAppointmentDate(appointment?.date);
                            const appointmentReason = appointment?.reason?.trim() ||
                                "No reason provided";
                            const appointmentStatus = appointment?.status ??
                                "UNKNOWN";
                            return (_jsxs("tr", { className: "transition-colors hover:bg-gray-50", children: [_jsxs("td", { className: "whitespace-nowrap px-6 py-4", children: [_jsx(Link, { to: `/treatment-plans/${plan.id}`, className: "font-medium text-blue-600 hover:text-blue-800", children: plan.name }), _jsxs("p", { className: "mt-1 text-xs text-gray-500", children: ["Plan ID: ", plan.id] })] }), _jsx("td", { className: "min-w-[240px] px-6 py-4", children: appointment ? (_jsxs("div", { children: [_jsxs(Link, { to: `/appointments`, className: "font-medium text-gray-900 hover:text-blue-600", children: ["Appointment #", appointment.id] }), _jsx("p", { className: "mt-1 text-sm text-gray-600", children: appointmentDate }), _jsx("p", { className: "mt-1 max-w-[220px] truncate text-xs text-gray-500", children: appointmentReason }), _jsx("span", { className: `mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getAppointmentStatusClass(appointmentStatus)}`, children: appointmentStatus })] })) : (_jsxs("div", { children: [_jsxs("p", { className: "font-medium text-gray-900", children: ["Appointment #", plan.appointmentId] }), _jsx("p", { className: "mt-1 text-xs text-red-600", children: "Appointment details unavailable" })] })) }), _jsxs("td", { className: "whitespace-nowrap px-6 py-4", children: [_jsx("p", { className: "font-medium text-gray-900", children: patientName }), plan.patient
                                                ?.patientNumber && (_jsx("p", { className: "mt-1 text-xs text-gray-500", children: plan.patient
                                                    .patientNumber }))] }), _jsx("td", { className: "whitespace-nowrap px-6 py-4", children: _jsx("span", { className: "font-medium text-gray-900", children: budget.planAmount.toFixed(2) }) }), _jsx("td", { className: "whitespace-nowrap px-6 py-4", children: _jsx("span", { className: "text-gray-700", children: budget.allocatedAmount.toFixed(2) }) }), _jsx("td", { className: `whitespace-nowrap px-6 py-4 font-medium ${budget.remainingAmount <=
                                            0
                                            ? "text-red-600"
                                            : "text-green-600"}`, children: budget.remainingAmount.toFixed(2) }), _jsx("td", { className: "whitespace-nowrap px-6 py-4", children: _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-medium ${getTreatmentPlanStatusClass(plan.status)}`, children: plan.status }) }), _jsx("td", { className: "whitespace-nowrap px-6 py-4 text-right", children: _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx(Link, { to: `/treatment-plans/${plan.id}`, className: "text-sm font-medium text-blue-600 hover:text-blue-800", children: "View" }), _jsx(Link, { to: `/treatment-plans/${plan.id}/edit`, className: "text-sm font-medium text-indigo-600 hover:text-indigo-800", children: "Edit" }), onDelete && (_jsx("button", { type: "button", onClick: () => onDelete(plan), className: "text-sm font-medium text-red-600 hover:text-red-800", children: "Delete" }))] }) })] }, plan.id));
                        }) })] }) }) }));
}
