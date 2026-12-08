import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useParams, } from "react-router-dom";
import { useGetTreatmentQuery, } from "../../features/treatments/treatmentApi";
import { getApiErrorMessage, } from "../../utils/apiError";
export default function TreatmentDetailsPage() {
    const { id } = useParams();
    const treatmentId = Number(id);
    const { data: treatment, isLoading, isError, error, } = useGetTreatmentQuery(treatmentId, {
        skip: !Number.isInteger(treatmentId) ||
            treatmentId <= 0,
    });
    if (isLoading) {
        return (_jsx("div", { className: "p-6", children: "Loading treatment..." }));
    }
    if (isError || !treatment) {
        return (_jsx("div", { className: "p-6", children: _jsx("div", { className: "rounded-lg bg-red-50 p-4 text-red-700", children: getApiErrorMessage(error, "Treatment not found.") }) }));
    }
    const dentist = treatment.dentist?.user
        ? `${treatment.dentist.user.firstName} ${treatment.dentist.user.lastName}`
        : `Dentist #${treatment.dentistId}`;
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { children: [_jsx(Link, { to: "/treatments", className: "text-sm text-blue-600 hover:underline", children: "\u2190 Treatments" }), _jsxs("div", { className: "mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold", children: treatment.name }), _jsxs("p", { className: "text-gray-500", children: ["Treatment #", treatment.id] })] }), _jsx(Link, { to: `/treatments/${treatment.id}/edit`, className: "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700", children: "Edit Treatment" })] })] }), _jsxs("div", { className: "grid grid-cols-1 gap-6 md:grid-cols-2", children: [_jsxs("div", { className: "rounded-xl border bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Treatment Information" }), _jsxs("dl", { className: "mt-5 space-y-4", children: [_jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Name" }), _jsx("dd", { className: "font-medium", children: treatment.name })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Dentist" }), _jsx("dd", { className: "font-medium", children: dentist })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Cost" }), _jsx("dd", { className: "text-xl font-bold", children: Number(treatment.cost).toFixed(2) })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-sm text-gray-500", children: "Status" }), _jsx("dd", { children: treatment.status })] })] })] }), _jsxs("div", { className: "rounded-xl border bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Treatment Plan" }), treatment.treatmentPlan ? (_jsxs("div", { className: "mt-5", children: [_jsx(Link, { to: `/treatment-plans/${treatment.treatmentPlan.id}`, className: "font-medium text-blue-600 hover:underline", children: treatment
                                            .treatmentPlan
                                            .name }), _jsxs("p", { className: "mt-2 text-sm text-gray-500", children: ["Plan budget:", " ", Number(treatment
                                                .treatmentPlan
                                                .totalCost).toFixed(2)] }), _jsxs("p", { className: "mt-1 text-sm text-gray-500", children: ["Status:", " ", treatment
                                                .treatmentPlan
                                                .status] })] })) : (_jsx("p", { className: "mt-5 text-gray-500", children: "This treatment is not attached to a treatment plan." }))] })] }), _jsxs("div", { className: "rounded-xl border bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Description" }), _jsx("p", { className: "mt-3 text-gray-600", children: treatment.description ||
                            "No description provided." })] })] }));
}
