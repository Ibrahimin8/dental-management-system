import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState, } from "react";
import { Link, useNavigate, useParams, } from "react-router-dom";
import { useGetInvoiceQuery, useUpdateInvoiceMutation, } from "../../features/invoices/invoiceApi";
import { getApiErrorMessage, } from "../../utils/apiError";
export default function InvoiceEditPage() {
    const { id } = useParams();
    const invoiceId = Number(id);
    const navigate = useNavigate();
    const { data: invoice, isLoading: invoiceLoading, isError, error: invoiceError, } = useGetInvoiceQuery(invoiceId, {
        skip: !Number.isInteger(invoiceId) ||
            invoiceId <= 0,
    });
    const [updateInvoice, { isLoading: isUpdating, },] = useUpdateInvoiceMutation();
    const [totalAmount, setTotalAmount,] = useState("");
    const [notes, setNotes] = useState("");
    const [error, setError] = useState("");
    useEffect(() => {
        if (!invoice) {
            return;
        }
        setTotalAmount(String(invoice.totalAmount));
        setNotes(invoice.notes || "");
    }, [invoice]);
    const paidAmount = invoice
        ? Number(invoice.paidAmount)
        : 0;
    const newTotal = Number(totalAmount) || 0;
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!invoice) {
            return;
        }
        setError("");
        if (!Number.isFinite(newTotal) ||
            newTotal <= 0) {
            setError("Please enter a valid total amount.");
            return;
        }
        if (newTotal < paidAmount) {
            setError(`Total cannot be less than the amount already paid (${paidAmount.toFixed(2)}). Adjust payments first if this invoice was overcharged.`);
            return;
        }
        const payload = {
            totalAmount: newTotal,
            notes: notes.trim(),
        };
        try {
            await updateInvoice({
                id: invoice.id,
                body: payload,
                patientId: invoice.patientId,
            }).unwrap();
            navigate(`/billing/${invoice.id}`);
        }
        catch (err) {
            setError(getApiErrorMessage(err, "Failed to update invoice."));
        }
    };
    if (invoiceLoading) {
        return (_jsx("div", { className: "p-6", children: "Loading invoice..." }));
    }
    if (isError || !invoice) {
        return (_jsxs("div", { className: "p-6", children: [_jsx("div", { className: "rounded-lg border border-red-200 bg-red-50 p-4 text-red-700", children: getApiErrorMessage(invoiceError, "Invoice not found.") }), _jsx(Link, { to: "/billing", className: "mt-4 inline-block text-sm text-blue-600 hover:underline", children: "\u2190 Back to Billing" })] }));
    }
    return (_jsxs("div", { className: "mx-auto max-w-2xl space-y-6 p-6", children: [_jsxs("div", { children: [_jsx(Link, { to: `/billing/${invoice.id}`, className: "text-sm text-blue-600 hover:underline", children: "\u2190 Invoice" }), _jsx("h1", { className: "mt-2 text-2xl font-bold text-gray-900", children: "Edit Invoice" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Only the total amount and notes can be edited here. Payments and line items are managed separately." })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-6 rounded-xl border bg-white p-6 shadow-sm", children: [error && (_jsx("div", { className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: error })), _jsxs("div", { children: [_jsx("label", { htmlFor: "totalAmount", className: "mb-2 block text-sm font-medium text-gray-700", children: "Total Amount" }), _jsx("input", { id: "totalAmount", type: "number", min: paidAmount, step: "0.01", value: totalAmount, onChange: (event) => setTotalAmount(event.target.value), className: "w-full rounded-lg border border-gray-300 px-3 py-2", required: true }), _jsxs("p", { className: "mt-1 text-xs text-gray-500", children: ["Already paid:", " ", _jsx("strong", { children: paidAmount.toFixed(2) }), " ", "\u2014 the total can't drop below this."] })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "notes", className: "mb-2 block text-sm font-medium text-gray-700", children: "Notes" }), _jsx("textarea", { id: "notes", value: notes, onChange: (event) => setNotes(event.target.value), rows: 4, className: "w-full rounded-lg border border-gray-300 px-3 py-2" })] }), _jsxs("div", { className: "flex justify-end gap-3 border-t pt-6", children: [_jsx(Link, { to: `/billing/${invoice.id}`, className: "rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50", children: "Cancel" }), _jsx("button", { type: "submit", disabled: isUpdating, className: "rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: isUpdating
                                    ? "Saving..."
                                    : "Save Changes" })] })] })] }));
}
