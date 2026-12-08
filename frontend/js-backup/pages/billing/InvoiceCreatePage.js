import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState, } from "react";
import { Link, useNavigate, } from "react-router-dom";
import patientApi from "../../features/patients/patientApi";
import { useCreateInvoiceMutation, } from "../../features/invoices/invoiceApi";
import { getApiErrorMessage, } from "../../utils/apiError";
function makeDraftItem() {
    return {
        key: typeof crypto !== "undefined" &&
            "randomUUID" in crypto
            ? crypto.randomUUID()
            : String(Date.now()) +
                Math.random(),
        description: "",
        quantity: "1",
        unitPrice: "",
    };
}
export default function InvoiceCreatePage() {
    const navigate = useNavigate();
    const [createInvoice, { isLoading: isCreating, },] = useCreateInvoiceMutation();
    const [patients, setPatients,] = useState([]);
    const [patientsLoading, setPatientsLoading,] = useState(true);
    const [patientId, setPatientId,] = useState("");
    const [items, setItems,] = useState([
        makeDraftItem(),
    ]);
    /*
     * Manual total is only used when there
     * are no line items -- e.g. a lump-sum
     * invoice with no itemized breakdown.
     */
    const [manualTotal, setManualTotal,] = useState("");
    const [invoiceDate, setInvoiceDate,] = useState("");
    const [notes, setNotes] = useState("");
    const [error, setError] = useState("");
    useEffect(() => {
        let cancelled = false;
        const loadPatients = async () => {
            try {
                setPatientsLoading(true);
                setError("");
                const result = await patientApi.getAll();
                if (!cancelled) {
                    setPatients(result);
                }
            }
            catch (err) {
                if (!cancelled) {
                    setError(getApiErrorMessage(err, "Failed to load patients."));
                }
            }
            finally {
                if (!cancelled) {
                    setPatientsLoading(false);
                }
            }
        };
        loadPatients();
        return () => {
            cancelled = true;
        };
    }, []);
    const getPatientName = (patient) => {
        if (patient.user) {
            return `${patient.user.firstName} ${patient.user.lastName}`;
        }
        return `Patient #${patient.id}`;
    };
    const validItems = useMemo(() => items.filter((item) => item.description.trim() &&
        Number(item.unitPrice) > 0), [items]);
    const itemsTotal = useMemo(() => validItems.reduce((sum, item) => sum +
        (Number(item.unitPrice) ||
            0) *
            (Number(item.quantity) || 1), 0), [validItems]);
    const hasItems = validItems.length > 0;
    const totalAmount = hasItems
        ? itemsTotal
        : Number(manualTotal) || 0;
    const updateItem = (key, field, value) => {
        setItems((current) => current.map((item) => item.key === key
            ? {
                ...item,
                [field]: value,
            }
            : item));
    };
    const addItemRow = () => {
        setItems((current) => [
            ...current,
            makeDraftItem(),
        ]);
    };
    const removeItemRow = (key) => {
        setItems((current) => current.filter((item) => item.key !== key));
    };
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        if (!patientId) {
            setError("Please select a patient.");
            return;
        }
        if (!Number.isFinite(totalAmount) ||
            totalAmount <= 0) {
            setError(hasItems
                ? "Add at least one line item with a valid price."
                : "Please enter a valid total amount, or add line items instead.");
            return;
        }
        const payloadItems = hasItems
            ? validItems.map((item) => ({
                description: item.description.trim(),
                quantity: Number(item.quantity) || 1,
                unitPrice: Number(item.unitPrice) || 0,
            }))
            : undefined;
        const payload = {
            patientId: Number(patientId),
            totalAmount,
            ...(notes.trim()
                ? {
                    notes: notes.trim(),
                }
                : {}),
            ...(invoiceDate
                ? {
                    invoiceDate: new Date(invoiceDate).toISOString(),
                }
                : {}),
            ...(payloadItems
                ? {
                    items: payloadItems,
                }
                : {}),
        };
        try {
            const result = await createInvoice(payload).unwrap();
            navigate(`/billing/${result.id}`);
        }
        catch (err) {
            setError(getApiErrorMessage(err, "Failed to create invoice."));
        }
    };
    return (_jsxs("div", { className: "mx-auto max-w-3xl space-y-6 p-6", children: [_jsxs("div", { children: [_jsx(Link, { to: "/billing", className: "text-sm text-blue-600 hover:underline", children: "\u2190 Billing" }), _jsx("h1", { className: "mt-2 text-2xl font-bold text-gray-900", children: "Create Invoice" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "New invoices start unpaid. Record payments separately once the invoice exists." })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-6 rounded-xl border bg-white p-6 shadow-sm", children: [error && (_jsx("div", { className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: error })), _jsxs("div", { children: [_jsx("label", { htmlFor: "patient", className: "mb-2 block text-sm font-medium text-gray-700", children: "Patient" }), _jsxs("select", { id: "patient", value: patientId, onChange: (event) => setPatientId(event.target.value), disabled: patientsLoading, className: "w-full rounded-lg border border-gray-300 px-3 py-2", required: true, children: [_jsx("option", { value: "", children: patientsLoading
                                            ? "Loading patients..."
                                            : "Select patient" }), patients.map((patient) => (_jsxs("option", { value: patient.id, children: [getPatientName(patient), patient.patientNumber
                                                ? ` (${patient.patientNumber})`
                                                : ""] }, patient.id)))] })] }), _jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center justify-between", children: [_jsx("label", { className: "text-sm font-medium text-gray-700", children: "Line Items" }), _jsx("button", { type: "button", onClick: addItemRow, className: "text-sm font-medium text-blue-600 hover:underline", children: "+ Add item" })] }), _jsx("div", { className: "space-y-3", children: items.map((item) => (_jsxs("div", { className: "flex flex-wrap items-start gap-2 rounded-lg border border-gray-200 p-3", children: [_jsx("input", { type: "text", value: item.description, onChange: (event) => updateItem(item.key, "description", event.target
                                                .value), placeholder: "Description", className: "min-w-[10rem] flex-1 rounded-lg border border-gray-300 px-3 py-2" }), _jsx("input", { type: "number", min: "1", step: "1", value: item.quantity, onChange: (event) => updateItem(item.key, "quantity", event.target
                                                .value), placeholder: "Qty", className: "w-20 rounded-lg border border-gray-300 px-3 py-2" }), _jsx("input", { type: "number", min: "0", step: "0.01", value: item.unitPrice, onChange: (event) => updateItem(item.key, "unitPrice", event.target
                                                .value), placeholder: "Unit price", className: "w-32 rounded-lg border border-gray-300 px-3 py-2" }), _jsx("button", { type: "button", onClick: () => removeItemRow(item.key), className: "rounded-lg border border-gray-300 px-3 py-2 text-sm text-red-600 hover:bg-red-50", children: "Remove" })] }, item.key))) }), _jsx("p", { className: "mt-2 text-xs text-gray-500", children: "Leave all line items empty to enter a lump-sum total instead." })] }), !hasItems && (_jsxs("div", { children: [_jsx("label", { htmlFor: "manualTotal", className: "mb-2 block text-sm font-medium text-gray-700", children: "Total Amount" }), _jsx("input", { id: "manualTotal", type: "number", min: "0", step: "0.01", value: manualTotal, onChange: (event) => setManualTotal(event.target
                                    .value), placeholder: "0.00", className: "w-full rounded-lg border border-gray-300 px-3 py-2" })] })), _jsxs("div", { children: [_jsx("label", { htmlFor: "invoiceDate", className: "mb-2 block text-sm font-medium text-gray-700", children: "Invoice Date" }), _jsx("input", { id: "invoiceDate", type: "date", value: invoiceDate, onChange: (event) => setInvoiceDate(event.target.value), className: "w-full rounded-lg border border-gray-300 px-3 py-2" }), _jsx("p", { className: "mt-1 text-xs text-gray-500", children: "Optional. Defaults to today." })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "notes", className: "mb-2 block text-sm font-medium text-gray-700", children: "Notes" }), _jsx("textarea", { id: "notes", value: notes, onChange: (event) => setNotes(event.target.value), rows: 3, className: "w-full rounded-lg border border-gray-300 px-3 py-2" })] }), _jsx("div", { className: "rounded-lg border border-blue-200 bg-blue-50 p-4", children: _jsxs("div", { className: "flex justify-between text-sm font-medium text-blue-900", children: [_jsx("span", { children: "Total Amount" }), _jsx("strong", { children: totalAmount.toFixed(2) })] }) }), _jsxs("div", { className: "flex justify-end gap-3 border-t pt-6", children: [_jsx(Link, { to: "/billing", className: "rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50", children: "Cancel" }), _jsx("button", { type: "submit", disabled: isCreating ||
                                    patientsLoading, className: "rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: isCreating
                                    ? "Creating..."
                                    : "Create Invoice" })] })] })] }));
}
