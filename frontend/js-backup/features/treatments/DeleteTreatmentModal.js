import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function DeleteTreatmentModal({ treatment, isDeleting, onConfirm, onCancel, }) {
    if (!treatment) {
        return null;
    }
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4", children: _jsxs("div", { className: "w-full max-w-md rounded-xl bg-white p-6 shadow-xl", children: [_jsx("h2", { className: "text-xl font-semibold text-gray-900", children: "Delete Treatment" }), _jsxs("p", { className: "mt-3 text-gray-600", children: ["Are you sure you want to delete", " ", _jsx("strong", { children: treatment.name }), "?"] }), _jsxs("div", { className: "mt-3 rounded-lg bg-gray-50 p-3 text-sm", children: [_jsxs("p", { children: ["Cost:", " ", _jsx("strong", { children: Number(treatment.cost).toFixed(2) })] }), treatment.treatmentPlan && (_jsxs("p", { className: "mt-1", children: ["Plan:", " ", _jsx("strong", { children: treatment
                                        .treatmentPlan
                                        .name })] }))] }), _jsx("p", { className: "mt-3 text-sm text-gray-500", children: "Deleting this treatment will release its allocated budget from the treatment plan." }), _jsxs("div", { className: "mt-6 flex justify-end gap-3", children: [_jsx("button", { type: "button", onClick: onCancel, disabled: isDeleting, className: "rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50", children: "Cancel" }), _jsx("button", { type: "button", onClick: onConfirm, disabled: isDeleting, className: "rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50", children: isDeleting
                                ? "Deleting..."
                                : "Delete" })] })] }) }));
}
