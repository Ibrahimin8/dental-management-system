import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
import { useGetInvoicesQuery, } from "../../features/invoices/invoiceApi";
import InvoiceTable from "../../features/invoices/InvoiceTable";
import { getApiErrorMessage, } from "../../utils/apiError";
export default function InvoicesPage() {
    const { data: invoices = [], isLoading, isError, error, refetch, } = useGetInvoicesQuery();
    if (isLoading) {
        return (_jsx("div", { className: "p-6", children: "Loading invoices..." }));
    }
    if (isError) {
        return (_jsx("div", { className: "p-6", children: _jsxs("div", { className: "rounded-lg bg-red-50 p-4 text-red-700", children: [getApiErrorMessage(error, "Failed to load invoices."), _jsx("button", { onClick: () => refetch(), className: "ml-4 underline", children: "Retry" })] }) }));
    }
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { className: "flex flex-col justify-between gap-4 sm:flex-row sm:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Billing" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Patient invoices and payments." })] }), _jsxs("div", { className: "flex gap-3", children: [_jsx(Link, { to: "/billing/payments", className: "rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50", children: "All Payments" }), _jsx(Link, { to: "/billing/new", className: "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700", children: "+ New Invoice" })] })] }), _jsx(InvoiceTable, { invoices: invoices })] }));
}
