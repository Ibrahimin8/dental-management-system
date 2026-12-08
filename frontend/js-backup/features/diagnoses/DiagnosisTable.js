import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
export default function DiagnosisTable({ diagnoses, onDelete, }) {
    if (diagnoses.length === 0) {
        return (_jsx("div", { className: "rounded-lg border bg-white p-8 text-center text-gray-500", children: "No diagnoses found." }));
    }
    return (_jsx("div", { className: "overflow-hidden rounded-xl border bg-white shadow-sm", children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-gray-200", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Code" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Description" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Patient" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Dentist" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Appointment" }), _jsx("th", { className: "px-6 py-3 text-right text-xs font-medium uppercase text-gray-500", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200", children: diagnoses.map((diagnosis) => {
                            const patientName = diagnosis.patient?.user
                                ? `${diagnosis.patient.user.firstName} ${diagnosis.patient.user.lastName}`
                                : `Patient #${diagnosis.patientId}`;
                            const dentistName = diagnosis.dentist?.user
                                ? `${diagnosis.dentist.user.firstName} ${diagnosis.dentist.user.lastName}`
                                : `Dentist #${diagnosis.dentistId}`;
                            const appointmentDate = diagnosis.appointment
                                ?.date
                                ? new Date(diagnosis.appointment.date).toLocaleDateString(undefined, {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                })
                                : `#${diagnosis.appointmentId}`;
                            return (_jsxs("tr", { children: [_jsxs("td", { className: "px-6 py-4", children: [_jsx(Link, { to: `/diagnoses/${diagnosis.id}`, className: "font-medium text-blue-600 hover:text-blue-800", children: diagnosis.code }), _jsxs("p", { className: "text-xs text-gray-500", children: ["ID: ", diagnosis.id] })] }), _jsx("td", { className: "max-w-xs truncate px-6 py-4", children: diagnosis.description }), _jsx("td", { className: "px-6 py-4", children: patientName }), _jsx("td", { className: "px-6 py-4", children: dentistName }), _jsx("td", { className: "px-6 py-4", children: appointmentDate }), _jsx("td", { className: "px-6 py-4 text-right", children: _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx(Link, { to: `/diagnoses/${diagnosis.id}`, className: "text-sm font-medium text-blue-600 hover:text-blue-800", children: "View" }), _jsx(Link, { to: `/diagnoses/${diagnosis.id}/edit`, className: "text-sm font-medium text-indigo-600 hover:text-indigo-800", children: "Edit" }), onDelete && (_jsx("button", { type: "button", onClick: () => onDelete(diagnosis), className: "text-sm font-medium text-red-600 hover:text-red-800", children: "Delete" }))] }) })] }, diagnosis.id));
                        }) })] }) }) }));
}
