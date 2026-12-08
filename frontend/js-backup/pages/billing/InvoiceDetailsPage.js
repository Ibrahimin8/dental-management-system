import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link, useParams, } from "react-router-dom";
import { useGetInvoiceQuery, } from "../../features/invoices/invoiceApi";
import RecordPaymentModal from "../../features/payments/RecordPaymentModal";
import { useAppSelector, } from "../../hooks/useAppSelector";
import { getApiErrorMessage, } from "../../utils/apiError";
const statusStyles = {
    UNPAID: "bg-red-100 text-red-700",
    PARTIALLY_PAID: "bg-yellow-100 text-yellow-700",
    PAID: "bg-green-100 text-green-700",
    CANCELLED: "bg-gray-100 text-gray-700",
};
export default function InvoiceDetailsPage() {
    const { id } = useParams();
    const invoiceId = Number(id);
    const role = useAppSelector((state) => state.auth.user?.role);
    const canRecordPayment = role === "ADMIN" ||
        role === "RECEPTIONIST";
    const [showPaymentModal, setShowPaymentModal,] = useState(false);
    const { data: invoice, isLoading, isError, error, } = useGetInvoiceQuery(invoiceId, {
        skip: !Number.isInteger(invoiceId) ||
            invoiceId <= 0,
    });
    if (isLoading) {
        return (_jsx("div", { className: "p-6", children: "Loading invoice..." }));
    }
    if (isError || !invoice) {
        return (_jsx("div", { className: "p-6", children: _jsx("div", { className: "rounded-lg bg-red-50 p-4 text-red-700", children: getApiErrorMessage(error, "Invoice not found.") }) }));
    }
    const patientName = invoice.patient?.user
        ? `${invoice.patient.user.firstName} ${invoice.patient.user.lastName}`
        : `Patient #${invoice.patientId}`;
    const total = Number(invoice.totalAmount);
    const paid = Number(invoice.paidAmount);
    const remaining = Math.max(total - paid, 0);
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { className: "flex flex-col justify-between gap-4 sm:flex-row sm:items-center", children: [_jsxs("div", { children: [_jsx(Link, { to: "/billing", className: "text-sm text-blue-600 hover:underline", children: "\u2190 Billing" }), _jsxs("h1", { className: "mt-2 text-2xl font-bold", children: ["Invoice #", invoice.id] }), _jsxs("p", { className: "text-gray-500", children: ["Patient: ", patientName] })] }), _jsxs("div", { className: "flex gap-3", children: [_jsx(Link, { to: `/billing/${invoice.id}/edit`, className: "rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50", children: "Edit Invoice" }), canRecordPayment && (_jsx("button", { type: "button", onClick: () => setShowPaymentModal(true), disabled: remaining <= 0, className: "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: "Record Payment" }))] })] }), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-4", children: [_jsxs("div", { className: "rounded-xl border bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Total" }), _jsx("p", { className: "mt-1 text-xl font-bold", children: total.toFixed(2) })] }), _jsxs("div", { className: "rounded-xl border bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Paid" }), _jsx("p", { className: "mt-1 text-xl font-bold text-green-600", children: paid.toFixed(2) })] }), _jsxs("div", { className: "rounded-xl border bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Remaining" }), _jsx("p", { className: "mt-1 text-xl font-bold text-blue-600", children: remaining.toFixed(2) })] }), _jsxs("div", { className: "rounded-xl border bg-white p-4 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Status" }), _jsx("p", { className: "mt-1", children: _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-medium ${statusStyles[invoice.status]}`, children: invoice.status }) })] })] }), _jsxs("div", { className: "rounded-xl border bg-white shadow-sm", children: [_jsx("div", { className: "border-b p-6", children: _jsx("h2", { className: "text-lg font-semibold", children: "Line Items" }) }), invoice.items &&
                        invoice.items.length >
                            0 ? (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-xs uppercase text-gray-500", children: "Description" }), _jsx("th", { className: "px-6 py-3 text-left text-xs uppercase text-gray-500", children: "Qty" }), _jsx("th", { className: "px-6 py-3 text-left text-xs uppercase text-gray-500", children: "Unit Price" }), _jsx("th", { className: "px-6 py-3 text-left text-xs uppercase text-gray-500", children: "Total" })] }) }), _jsx("tbody", { className: "divide-y", children: invoice.items.map((item) => (_jsxs("tr", { children: [_jsx("td", { className: "px-6 py-4", children: item.description }), _jsx("td", { className: "px-6 py-4", children: item.quantity }), _jsx("td", { className: "px-6 py-4", children: Number(item.unitPrice).toFixed(2) }), _jsx("td", { className: "px-6 py-4 font-medium", children: Number(item.total).toFixed(2) })] }, item.id))) })] }) })) : (_jsx("p", { className: "p-6 text-gray-500", children: "No itemized line items on this invoice." }))] }), _jsxs("div", { className: "rounded-xl border bg-white shadow-sm", children: [_jsx("div", { className: "border-b p-6", children: _jsx("h2", { className: "text-lg font-semibold", children: "Payment History" }) }), invoice.payments &&
                        invoice.payments.length >
                            0 ? (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-xs uppercase text-gray-500", children: "Date" }), _jsx("th", { className: "px-6 py-3 text-left text-xs uppercase text-gray-500", children: "Amount" }), _jsx("th", { className: "px-6 py-3 text-left text-xs uppercase text-gray-500", children: "Method" }), _jsx("th", { className: "px-6 py-3 text-left text-xs uppercase text-gray-500", children: "Reference" })] }) }), _jsx("tbody", { className: "divide-y", children: invoice.payments.map((payment) => (_jsxs("tr", { children: [_jsx("td", { className: "px-6 py-4", children: new Date(payment.paymentDate).toLocaleString() }), _jsx("td", { className: "px-6 py-4 font-medium", children: Number(payment.amount).toFixed(2) }), _jsx("td", { className: "px-6 py-4", children: payment.method }), _jsx("td", { className: "px-6 py-4", children: payment.reference ||
                                                    "—" })] }, payment.id))) })] }) })) : (_jsx("p", { className: "p-6 text-gray-500", children: "No payments recorded yet." }))] }), invoice.notes && (_jsxs("div", { className: "rounded-xl border bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Notes" }), _jsx("p", { className: "mt-3 text-gray-600", children: invoice.notes })] })), showPaymentModal && (_jsx(RecordPaymentModal, { invoice: invoice, onClose: () => setShowPaymentModal(false), onRecorded: () => setShowPaymentModal(false) }))] }));
}
