import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
import { useGetPaymentsQuery, } from "../../features/payments/paymentApi";
import { getApiErrorMessage, } from "../../utils/apiError";
export default function PaymentsPage() {
    const { data: payments = [], isLoading, isError, error, refetch, } = useGetPaymentsQuery();
    if (isLoading) {
        return (_jsx("div", { className: "p-6", children: "Loading payments..." }));
    }
    if (isError) {
        return (_jsx("div", { className: "p-6", children: _jsxs("div", { className: "rounded-lg bg-red-50 p-4 text-red-700", children: [getApiErrorMessage(error, "Failed to load payments."), _jsx("button", { onClick: () => refetch(), className: "ml-4 underline", children: "Retry" })] }) }));
    }
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { children: [_jsx(Link, { to: "/billing", className: "text-sm text-blue-600 hover:underline", children: "\u2190 Billing" }), _jsx("h1", { className: "mt-2 text-2xl font-bold text-gray-900", children: "All Payments" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Every payment recorded across all invoices. Payments can't be edited or deleted once recorded." })] }), payments.length === 0 ? (_jsx("div", { className: "rounded-lg border bg-white p-8 text-center text-gray-500", children: "No payments recorded yet." })) : (_jsx("div", { className: "overflow-hidden rounded-xl border bg-white shadow-sm", children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-gray-200", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Date" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Invoice" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Patient" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Amount" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Method" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Reference" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200", children: payments.map((payment) => {
                                    const patientName = payment
                                        .invoice
                                        ?.patient
                                        ?.user
                                        ? `${payment.invoice.patient.user.firstName} ${payment.invoice.patient.user.lastName}`
                                        : payment
                                            .invoice
                                            ?.patientId
                                            ? `Patient #${payment.invoice.patientId}`
                                            : "—";
                                    return (_jsxs("tr", { children: [_jsx("td", { className: "px-6 py-4", children: new Date(payment.paymentDate).toLocaleString() }), _jsx("td", { className: "px-6 py-4", children: _jsxs(Link, { to: `/billing/${payment.invoiceId}`, className: "text-blue-600 hover:underline", children: ["Invoice #", payment.invoiceId] }) }), _jsx("td", { className: "px-6 py-4", children: patientName }), _jsx("td", { className: "px-6 py-4 font-medium", children: Number(payment.amount).toFixed(2) }), _jsx("td", { className: "px-6 py-4", children: payment.method }), _jsx("td", { className: "px-6 py-4", children: payment.reference ||
                                                    "—" })] }, payment.id));
                                }) })] }) }) }))] }));
}
