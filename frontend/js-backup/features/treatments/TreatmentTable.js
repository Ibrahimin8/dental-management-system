import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
export default function TreatmentTable({ treatments, onDelete, }) {
    if (treatments.length === 0) {
        return (_jsx("div", { className: "rounded-lg border bg-white p-8 text-center text-gray-500", children: "No treatments found." }));
    }
    return (_jsx("div", { className: "overflow-hidden rounded-xl border bg-white shadow-sm", children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-gray-200", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Treatment" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Dentist" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Treatment Plan" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Cost" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Status" }), _jsx("th", { className: "px-6 py-3 text-right text-xs font-medium uppercase text-gray-500", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200", children: treatments.map((treatment) => {
                            const dentistName = treatment.dentist?.user
                                ? `${treatment.dentist.user.firstName} ${treatment.dentist.user.lastName}`
                                : `Dentist #${treatment.dentistId}`;
                            return (_jsxs("tr", { children: [_jsxs("td", { className: "px-6 py-4", children: [_jsx(Link, { to: `/treatments/${treatment.id}`, className: "font-medium text-blue-600 hover:text-blue-800", children: treatment.name }), _jsxs("p", { className: "text-xs text-gray-500", children: ["ID: ", treatment.id] })] }), _jsx("td", { className: "px-6 py-4", children: dentistName }), _jsx("td", { className: "px-6 py-4", children: treatment.treatmentPlan ? (_jsx(Link, { to: `/treatment-plans/${treatment.treatmentPlan.id}`, className: "text-blue-600 hover:underline", children: treatment
                                                .treatmentPlan
                                                .name })) : (_jsx("span", { className: "text-gray-400", children: "No plan" })) }), _jsx("td", { className: "px-6 py-4 font-medium", children: Number(treatment.cost).toFixed(2) }), _jsx("td", { className: "px-6 py-4", children: _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-medium ${treatment.status ===
                                                "COMPLETED"
                                                ? "bg-green-100 text-green-700"
                                                : treatment.status ===
                                                    "IN_PROGRESS"
                                                    ? "bg-yellow-100 text-yellow-700"
                                                    : treatment.status ===
                                                        "CANCELLED"
                                                        ? "bg-red-100 text-red-700"
                                                        : "bg-gray-100 text-gray-700"}`, children: treatment.status }) }), _jsx("td", { className: "px-6 py-4 text-right", children: _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx(Link, { to: `/treatments/${treatment.id}`, className: "text-sm font-medium text-blue-600 hover:text-blue-800", children: "View" }), _jsx(Link, { to: `/treatments/${treatment.id}/edit`, className: "text-sm font-medium text-indigo-600 hover:text-indigo-800", children: "Edit" }), onDelete && (_jsx("button", { type: "button", onClick: () => onDelete(treatment), className: "text-sm font-medium text-red-600 hover:text-red-800", children: "Delete" }))] }) })] }, treatment.id));
                        }) })] }) }) }));
}
