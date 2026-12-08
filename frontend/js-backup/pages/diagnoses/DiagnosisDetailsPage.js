import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useParams, } from "react-router-dom";
import { useGetDiagnosisQuery, } from "../../features/diagnoses/diagnosisApi";
import { getApiErrorMessage, } from "../../utils/apiError";
export default function DiagnosisDetailsPage() {
    const { id } = useParams();
    const diagnosisId = Number(id);
    const { data: diagnosis, isLoading, isError, error, } = useGetDiagnosisQuery(diagnosisId, {
        skip: !Number.isInteger(diagnosisId) ||
            diagnosisId <= 0,
    });
    if (isLoading) {
        return (_jsx("div", { className: "p-6", children: "Loading diagnosis..." }));
    }
    if (isError || !diagnosis) {
        return (_jsx("div", { className: "p-6", children: _jsx("div", { className: "rounded-lg bg-red-50 p-4 text-red-700", children: getApiErrorMessage(error, "Diagnosis not found.") }) }));
    }
    const patientName = diagnosis.patient?.user
        ? `${diagnosis.patient.user.firstName} ${diagnosis.patient.user.lastName}`
        : `Patient #${diagnosis.patientId}`;
    const dentistName = diagnosis.dentist?.user
        ? `${diagnosis.dentist.user.firstName} ${diagnosis.dentist.user.lastName}`
        : `Dentist #${diagnosis.dentistId}`;
    const appointmentDate = diagnosis.appointment?.date
        ? new Date(diagnosis.appointment.date).toLocaleString()
        : `#${diagnosis.appointmentId}`;
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { children: [_jsx(Link, { to: "/diagnoses", className: "text-sm text-blue-600 hover:underline", children: "\u00E2\u2020\u0090 Diagnoses" }), _jsxs("div", { className: "mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold", children: diagnosis.code }), _jsxs("p", { className: "text-gray-500", children: ["Diagnosis #", diagnosis.id] })] }), _jsx(Link, { to: `/diagnoses/${diagnosis.id}/edit`, className: "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700", children: "Edit Diagnosis" })] })] }), _jsxs("div", { className: "grid grid-cols-1 gap-6 md:grid-cols-2", children: [_jsxs("div", { className: "rounded-xl border bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Diagnosis Information" }), _jsxs("dl", { className: "mt-5 space-y-4", children: [_jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Code" }), _jsx("dd", { className: "font-medium", children: diagnosis.code })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Description" }), _jsx("dd", { className: "font-medium", children: diagnosis.description })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Notes" }), _jsx("dd", { children: diagnosis.notes ||
                                                    "No notes provided." })] })] })] }), _jsxs("div", { className: "rounded-xl border bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Visit Information" }), _jsxs("dl", { className: "mt-5 space-y-4", children: [_jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Patient" }), _jsx("dd", { className: "font-medium", children: patientName })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Dentist" }), _jsx("dd", { className: "font-medium", children: dentistName })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Appointment" }), _jsx("dd", { className: "font-medium", children: appointmentDate })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Dental Record" }), _jsx("dd", { className: "font-medium", children: diagnosis.dentalRecordId ? (_jsxs(Link, { to: `/dental-records/${diagnosis.dentalRecordId}`, className: "text-blue-600 hover:underline", children: ["Record #", diagnosis.dentalRecordId] })) : (_jsx("span", { className: "text-gray-400", children: "None" })) })] })] })] })] })] }));
}
