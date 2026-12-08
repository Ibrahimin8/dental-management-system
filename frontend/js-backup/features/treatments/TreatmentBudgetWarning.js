import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function TreatmentBudgetWarning({ remainingBudget, treatmentCost, }) {
    if (treatmentCost <= remainingBudget) {
        return (_jsxs("div", { className: "rounded-lg border border-green-200 bg-green-50 p-4", children: [_jsx("p", { className: "text-sm font-medium text-green-800", children: "Treatment fits within the plan budget." }), _jsxs("p", { className: "mt-1 text-sm text-green-700", children: ["Remaining after this treatment:", " ", _jsx("strong", { children: (remainingBudget -
                                treatmentCost).toFixed(2) })] })] }));
    }
    return (_jsxs("div", { className: "rounded-lg border border-red-200 bg-red-50 p-4", children: [_jsx("p", { className: "text-sm font-medium text-red-800", children: "Treatment exceeds the available budget." }), _jsxs("p", { className: "mt-1 text-sm text-red-700", children: ["Available:", " ", _jsx("strong", { children: remainingBudget.toFixed(2) })] }), _jsxs("p", { className: "text-sm text-red-700", children: ["Treatment cost:", " ", _jsx("strong", { children: treatmentCost.toFixed(2) })] })] }));
}
