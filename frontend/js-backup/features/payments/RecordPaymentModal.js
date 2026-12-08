import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, } from "react";
import { useCreatePaymentMutation, } from "./paymentApi";
import { getApiErrorMessage, } from "../../utils/apiError";
const PAYMENT_METHODS = [
    "CASH",
    "CARD",
    "BANK_TRANSFER",
    "MOBILE_MONEY",
    "OTHER",
];
export default function RecordPaymentModal({ invoice, onClose, onRecorded, }) {
    const [createPayment, { isLoading: isRecording, },] = useCreatePaymentMutation();
    const [amount, setAmount] = useState("");
    const [method, setMethod] = useState("CASH");
    const [reference, setReference,] = useState("");
    const [notes, setNotes] = useState("");
    const [error, setError] = useState("");
    if (!invoice) {
        return null;
    }
    const totalAmount = Number(invoice.totalAmount);
    const paidAmount = Number(invoice.paidAmount);
    const remainingAmount = Math.max(totalAmount - paidAmount, 0);
    const parsedAmount = Number(amount) || 0;
    const amountIsValid = parsedAmount > 0 &&
        parsedAmount <=
            remainingAmount;
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        if (!amountIsValid) {
            setError(remainingAmount <= 0
                ? "This invoice is already fully paid."
                : `Please enter an amount between 0.01 and ${remainingAmount.toFixed(2)}.`);
            return;
        }
        try {
            await createPayment({
                invoiceId: invoice.id,
                amount: parsedAmount,
                method,
                ...(reference.trim()
                    ? {
                        reference: reference.trim(),
                    }
                    : {}),
                ...(notes.trim()
                    ? {
                        notes: notes.trim(),
                    }
                    : {}),
            }).unwrap();
            setAmount("");
            setReference("");
            setNotes("");
            onRecorded();
        }
        catch (err) {
            setError(getApiErrorMessage(err, "Failed to record payment."));
        }
    };
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4", children: _jsxs("div", { className: "w-full max-w-md rounded-xl bg-white p-6 shadow-xl", children: [_jsx("h2", { className: "text-xl font-semibold text-gray-900", children: "Record Payment" }), _jsxs("p", { className: "mt-1 text-sm text-gray-500", children: ["Invoice #", invoice.id] }), _jsxs("div", { className: "mt-4 rounded-lg bg-gray-50 p-3 text-sm", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Total" }), _jsx("strong", { children: totalAmount.toFixed(2) })] }), _jsxs("div", { className: "mt-1 flex justify-between", children: [_jsx("span", { children: "Already paid" }), _jsx("strong", { children: paidAmount.toFixed(2) })] }), _jsxs("div", { className: "mt-1 flex justify-between border-t pt-1", children: [_jsx("span", { children: "Remaining" }), _jsx("strong", { className: "text-blue-600", children: remainingAmount.toFixed(2) })] })] }), _jsxs("form", { onSubmit: handleSubmit, className: "mt-4 space-y-4", children: [error && (_jsx("div", { className: "rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700", children: error })), _jsxs("div", { children: [_jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700", children: "Amount" }), _jsx("input", { type: "number", min: "0.01", step: "0.01", max: remainingAmount, value: amount, onChange: (event) => setAmount(event.target
                                        .value), className: "w-full rounded-lg border border-gray-300 px-3 py-2", required: true, disabled: remainingAmount <=
                                        0 })] }), _jsxs("div", { children: [_jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700", children: "Method" }), _jsx("select", { value: method, onChange: (event) => setMethod(event.target
                                        .value), className: "w-full rounded-lg border border-gray-300 px-3 py-2", children: PAYMENT_METHODS.map((paymentMethod) => (_jsx("option", { value: paymentMethod, children: paymentMethod }, paymentMethod))) })] }), _jsxs("div", { children: [_jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700", children: "Reference" }), _jsx("input", { type: "text", value: reference, onChange: (event) => setReference(event.target
                                        .value), placeholder: "e.g. REC-0002", className: "w-full rounded-lg border border-gray-300 px-3 py-2" })] }), _jsxs("div", { children: [_jsx("label", { className: "mb-1 block text-sm font-medium text-gray-700", children: "Notes" }), _jsx("textarea", { value: notes, onChange: (event) => setNotes(event.target
                                        .value), rows: 2, className: "w-full rounded-lg border border-gray-300 px-3 py-2" })] }), _jsxs("div", { className: "flex justify-end gap-3 pt-2", children: [_jsx("button", { type: "button", onClick: onClose, disabled: isRecording, className: "rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50", children: "Cancel" }), _jsx("button", { type: "submit", disabled: isRecording ||
                                        remainingAmount <=
                                            0, className: "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: isRecording
                                        ? "Recording..."
                                        : "Record Payment" })] })] })] }) }));
}
