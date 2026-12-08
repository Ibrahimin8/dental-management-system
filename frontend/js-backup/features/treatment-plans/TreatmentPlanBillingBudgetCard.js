import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useGetTreatmentPlanBudgetQuery } from "./treatmentPlanApi";
const money = (value) => {
    const amount = Number(value);
    return Number.isFinite(amount)
        ? `${amount.toLocaleString("en-ET", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB`
        : "Unavailable";
};
export default function TreatmentPlanBillingBudgetCard({ planId }) {
    const { data, isLoading, isError, refetch } = useGetTreatmentPlanBudgetQuery(planId, { skip: !Number.isInteger(planId) || planId <= 0 });
    return (_jsxs("section", { className: "rounded-xl border border-gray-200 bg-white p-6 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "Billing Budget" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Invoice allocation, separate from clinical treatment costs." })] }), _jsx("button", { type: "button", onClick: () => refetch(), className: "rounded-md border px-3 py-2 text-sm", disabled: isLoading, children: "Refresh" })] }), isLoading ? _jsx("p", { className: "mt-4 text-sm text-gray-500", children: "Loading billing budget..." })
                : isError ? _jsx("p", { className: "mt-4 text-sm text-red-700", role: "alert", children: "Unable to load billing budget. Check your API and access permissions." })
                    : data ? (_jsxs("div", { className: "mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3", children: [_jsxs("div", { className: "rounded-lg bg-gray-50 p-4", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Planned cost" }), _jsx("p", { className: "mt-1 text-lg font-semibold", children: money(data.totalCost) })] }), _jsxs("div", { className: "rounded-lg bg-gray-50 p-4", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Already invoiced" }), _jsx("p", { className: "mt-1 text-lg font-semibold", children: money(data.invoicedAmount) })] }), _jsxs("div", { className: "rounded-lg bg-gray-50 p-4", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Available to invoice" }), _jsx("p", { className: "mt-1 text-lg font-semibold", children: money(data.remainingAmount) })] }), _jsx("p", { className: "text-sm text-gray-600 sm:col-span-3", children: data.canInvoice ? "This plan may accept further invoices, subject to backend validation." : "Further invoicing is unavailable for this plan." })] })) : _jsx("p", { className: "mt-4 text-sm text-gray-500", children: "No billing budget returned." })] }));
}
