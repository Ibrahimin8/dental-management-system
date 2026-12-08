import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* ============================================================
   PATIENT NAME
============================================================ */
function getPatientName(record) {
    const firstName = record.patient?.user?.firstName ??
        "";
    const lastName = record.patient?.user?.lastName ??
        "";
    return (`${firstName} ${lastName}`.trim() ||
        "Unknown Patient");
}
/* ============================================================
   DENTIST NAME
============================================================ */
function getDentistName(record) {
    const firstName = record.dentist?.user?.firstName ??
        "";
    const lastName = record.dentist?.user?.lastName ??
        "";
    return (`${firstName} ${lastName}`.trim() ||
        "Unknown Dentist");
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
        month: "short",
        day: "2-digit",
    });
}
/* ============================================================
   DATE + TIME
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
   TRUNCATE
============================================================ */
function truncate(value, maxLength = 60) {
    if (!value) {
        return "—";
    }
    if (value.length <= maxLength) {
        return value;
    }
    return `${value.substring(0, maxLength)}...`;
}
/* ============================================================
   COMPONENT
============================================================ */
export default function DentalRecordsTable({ records, onView, onEdit, onDelete, }) {
    if (records.length === 0) {
        return (_jsx("div", { className: "flex min-h-[220px] items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50", children: _jsxs("div", { className: "text-center", children: [_jsx("p", { className: "text-base font-medium text-gray-700", children: "No dental records found" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Create a dental record to see it here." })] }) }));
    }
    return (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-gray-200", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { scope: "col", className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500", children: "ID" }), _jsx("th", { scope: "col", className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Appointment" }), _jsx("th", { scope: "col", className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Patient" }), _jsx("th", { scope: "col", className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Tooth" }), _jsx("th", { scope: "col", className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Examination" }), _jsx("th", { scope: "col", className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Diagnosis" }), _jsx("th", { scope: "col", className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Dentist" }), _jsx("th", { scope: "col", className: "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Date" }), _jsx("th", { scope: "col", className: "px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200 bg-white", children: records.map((record) => (_jsxs("tr", { className: "transition hover:bg-gray-50", children: [_jsxs("td", { className: "whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-900", children: ["#", record.id] }), _jsxs("td", { className: "px-4 py-4", children: [_jsxs("div", { className: "text-sm font-medium text-gray-900", children: ["#", record.appointmentId] }), _jsx("div", { className: "mt-1 text-xs text-gray-500", children: formatDateTime(record.appointment?.date) }), record.appointment?.reason && (_jsx("div", { className: "mt-1 max-w-[180px] text-xs text-gray-400", children: truncate(record.appointment.reason, 35) }))] }), _jsxs("td", { className: "px-4 py-4", children: [_jsx("div", { className: "text-sm font-medium text-gray-900", children: getPatientName(record) }), _jsx("div", { className: "mt-1 text-xs text-gray-500", children: record.patient
                                            ?.patientNumber ??
                                            "—" })] }), _jsx("td", { className: "whitespace-nowrap px-4 py-4 text-sm text-gray-700", children: record.toothNumber || "—" }), _jsx("td", { className: "max-w-xs px-4 py-4 text-sm text-gray-700", children: truncate(record.examination) }), _jsx("td", { className: "max-w-xs px-4 py-4 text-sm text-gray-700", children: truncate(record.diagnosis) }), _jsx("td", { className: "whitespace-nowrap px-4 py-4 text-sm text-gray-700", children: getDentistName(record) }), _jsx("td", { className: "whitespace-nowrap px-4 py-4 text-sm text-gray-500", children: formatDate(record.createdAt) }), _jsx("td", { className: "whitespace-nowrap px-4 py-4 text-right text-sm", children: _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { type: "button", onClick: () => onView(record), className: "rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100", children: "View" }), _jsx("button", { type: "button", onClick: () => onEdit(record), className: "rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700", children: "Edit" }), _jsx("button", { type: "button", onClick: () => onDelete(record), className: "rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700", children: "Delete" })] }) })] }, record.id))) })] }) }));
}
