import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { calculateTreatmentPlanBudget, } from "./treatmentPlanBudget";
export default function TreatmentPlanBudgetCard({ plan, }) {
    const budget = calculateTreatmentPlanBudget(plan);
    return (_jsxs("div", { className: "rounded-xl border bg-white p-5 shadow-sm", children: [_jsxs("div", { className: "mb-4 flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900", children: "Treatment Budget" }), _jsx("p", { className: "text-sm text-gray-500", children: plan.name })] }), _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-medium ${plan.status === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : plan.status === "COMPLETED"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-red-100 text-red-700"}`, children: plan.status })] }), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-3", children: [_jsxs("div", { className: "rounded-lg bg-gray-50 p-4", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Plan Amount" }), _jsx("p", { className: "mt-1 text-xl font-bold", children: budget.planAmount.toFixed(2) })] }), _jsxs("div", { className: "rounded-lg bg-gray-50 p-4", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Allocated" }), _jsx("p", { className: "mt-1 text-xl font-bold", children: budget.allocatedAmount.toFixed(2) })] }), _jsxs("div", { className: "rounded-lg bg-gray-50 p-4", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Remaining" }), _jsx("p", { className: `mt-1 text-xl font-bold ${budget.remainingAmount <= 0
                                    ? "text-red-600"
                                    : "text-green-600"}`, children: budget.remainingAmount.toFixed(2) })] })] }), _jsxs("div", { className: "mt-5", children: [_jsxs("div", { className: "mb-2 flex justify-between text-sm", children: [_jsx("span", { className: "text-gray-500", children: "Budget Used" }), _jsxs("span", { className: "font-medium", children: [budget.percentageUsed.toFixed(1), "%"] })] }), _jsx("div", { className: "h-3 overflow-hidden rounded-full bg-gray-200", children: _jsx("div", { className: `h-full transition-all ${budget.percentageUsed >= 100
                                ? "bg-red-500"
                                : budget.percentageUsed >= 80
                                    ? "bg-yellow-500"
                                    : "bg-green-500"}`, style: {
                                width: `${budget.percentageUsed}%`,
                            } }) })] })] }));
}
