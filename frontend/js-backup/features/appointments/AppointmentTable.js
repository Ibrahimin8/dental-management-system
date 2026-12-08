import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
function formatDate(date) {
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) {
        return '—';
    }
    return value.toLocaleString();
}
function getPatientName(appointment) {
    const firstName = appointment.patient?.user?.firstName ?? '';
    const lastName = appointment.patient?.user?.lastName ?? '';
    return `${firstName} ${lastName}`.trim() || 'Unknown';
}
function getDentistName(appointment) {
    const firstName = appointment.dentist?.user?.firstName ?? '';
    const lastName = appointment.dentist?.user?.lastName ?? '';
    return `${firstName} ${lastName}`.trim() || 'Unknown';
}
function getStatusClass(status) {
    switch (status) {
        case 'SCHEDULED':
            return 'bg-blue-100 text-blue-800';
        case 'CONFIRMED':
            return 'bg-green-100 text-green-800';
        case 'CHECKED_IN':
            return 'bg-purple-100 text-purple-800';
        case 'COMPLETED':
            return 'bg-emerald-100 text-emerald-800';
        case 'CANCELLED':
            return 'bg-red-100 text-red-800';
        case 'NO_SHOW':
            return 'bg-gray-200 text-gray-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}
export default function AppointmentTable({ appointments, onEdit, onStatusChange, }) {
    if (appointments.length === 0) {
        return (_jsx("div", { className: "rounded-lg border bg-white p-8 text-center text-gray-500", children: "No appointments found." }));
    }
    return (_jsx("div", { className: "overflow-x-auto rounded-lg border bg-white", children: _jsxs("table", { className: "min-w-full divide-y divide-gray-200", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600", children: "Date & Time" }), _jsx("th", { className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600", children: "Patient Number" }), _jsx("th", { className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600", children: "Patient" }), _jsx("th", { className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600", children: "Dentist" }), _jsx("th", { className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600", children: "Reason" }), _jsx("th", { className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600", children: "Status" }), _jsx("th", { className: "px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200 bg-white", children: appointments.map((appointment) => (_jsxs("tr", { className: "hover:bg-gray-50", children: [_jsx("td", { className: "whitespace-nowrap px-4 py-4 text-sm text-gray-700", children: formatDate(appointment.date) }), _jsx("td", { className: "whitespace-nowrap px-4 py-4 text-sm font-semibold text-gray-900", children: appointment.patient?.patientNumber ?? '—' }), _jsx("td", { className: "whitespace-nowrap px-4 py-4 text-sm text-gray-700", children: getPatientName(appointment) }), _jsx("td", { className: "whitespace-nowrap px-4 py-4 text-sm text-gray-700", children: getDentistName(appointment) }), _jsx("td", { className: "max-w-xs px-4 py-4 text-sm text-gray-700", children: _jsx("span", { className: "line-clamp-2", children: appointment.reason || '—' }) }), _jsx("td", { className: "whitespace-nowrap px-4 py-4", children: _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(appointment.status)}`, children: appointment.status.replace('_', ' ') }) }), _jsx("td", { className: "whitespace-nowrap px-4 py-4 text-right", children: _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { type: "button", onClick: () => onEdit(appointment), className: "rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700", children: "Edit" }), _jsxs("select", { value: appointment.status, onChange: (event) => onStatusChange(appointment, event.target
                                                .value), className: "rounded-md border border-gray-300 px-2 py-1.5 text-xs", "aria-label": "Change appointment status", children: [_jsx("option", { value: "SCHEDULED", children: "Scheduled" }), _jsx("option", { value: "CONFIRMED", children: "Confirmed" }), _jsx("option", { value: "CHECKED_IN", children: "Checked In" }), _jsx("option", { value: "COMPLETED", children: "Completed" }), _jsx("option", { value: "CANCELLED", children: "Cancelled" }), _jsx("option", { value: "NO_SHOW", children: "No Show" })] })] }) })] }, appointment.id))) })] }) }));
}
