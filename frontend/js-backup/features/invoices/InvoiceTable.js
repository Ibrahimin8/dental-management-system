import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
const statusStyles = {
    UNPAID: "bg-red-100 text-red-700",
    PARTIALLY_PAID: "bg-yellow-100 text-yellow-700",
    PAID: "bg-green-100 text-green-700",
    CANCELLED: "bg-gray-100 text-gray-700",
};
export default function InvoiceTable({ invoices, }) {
    if (invoices.length === 0) {
        return (_jsx("div", { className: "rounded-lg border bg-white p-8 text-center text-gray-500", children: "No invoices found." }));
    }
    return (_jsx("div", { className: "overflow-hidden rounded-xl border bg-white shadow-sm", children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-gray-200", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Invoice" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Patient" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Treatment Plan" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Total" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Paid" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Remaining" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium uppercase text-gray-500", children: "Status" }), _jsx("th", { className: "px-6 py-3 text-right text-xs font-medium uppercase text-gray-500", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200", children: invoices.map((invoice) => {
                            const patientName = invoice.patient?.user
                                ? `${invoice.patient.user.firstName} ${invoice.patient.user.lastName}`
                                : `Patient #${invoice.patientId}`;
                            const total = Number(invoice.totalAmount);
                            const paid = Number(invoice.paidAmount);
                            const remaining = Math.max(invoice.remainingAmount !==
                                undefined
                                ? Number(invoice.remainingAmount)
                                : total - paid, 0);
                            return (_jsxs("tr", { children: [_jsxs("td", { className: "px-6 py-4", children: [_jsxs(Link, { to: `/billing/${invoice.id}`, className: "font-medium text-blue-600 hover:text-blue-800", children: ["Invoice #", invoice.id] }), _jsx("p", { className: "text-xs text-gray-500", children: new Date(invoice.invoiceDate).toLocaleDateString() })] }), _jsx("td", { className: "px-6 py-4", children: _jsxs("div", { children: [_jsx("p", { className: "font-medium text-gray-900", children: patientName }), invoice.patient
                                                    ?.patientNumber && (_jsx("p", { className: "text-xs text-gray-500", children: invoice
                                                        .patient
                                                        .patientNumber }))] }) }), _jsx("td", { className: "px-6 py-4", children: invoice.treatmentPlan ? (_jsxs(Link, { to: `/treatment-plans/${invoice.treatmentPlan.id}`, className: "font-medium text-indigo-600 hover:text-indigo-800", children: [invoice
                                                    .treatmentPlan
                                                    .name, _jsxs("p", { className: "mt-0.5 text-xs text-gray-500", children: ["Plan #", invoice
                                                            .treatmentPlan
                                                            .id] })] })) : (_jsx("span", { className: "text-sm text-gray-400", children: "Not linked" })) }), _jsx("td", { className: "px-6 py-4", children: total.toFixed(2) }), _jsx("td", { className: "px-6 py-4", children: paid.toFixed(2) }), _jsx("td", { className: "px-6 py-4 font-medium", children: remaining.toFixed(2) }), _jsx("td", { className: "px-6 py-4", children: _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-medium ${statusStyles[invoice.status]}`, children: invoice.status }) }), _jsx("td", { className: "px-6 py-4 text-right", children: _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx(Link, { to: `/billing/${invoice.id}`, className: "text-sm font-medium text-blue-600 hover:text-blue-800", children: "View" }), _jsx(Link, { to: `/billing/${invoice.id}/edit`, className: "text-sm font-medium text-indigo-600 hover:text-indigo-800", children: "Edit" })] }) })] }, invoice.id));
                        }) })] }) }) }));
}
