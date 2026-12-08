import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useGetTreatmentsQuery, useDeleteTreatmentMutation, } from "../../features/treatments/treatmentApi";
import TreatmentTable from "../../features/treatments/TreatmentTable";
import DeleteTreatmentModal from "../../features/treatments/DeleteTreatmentModal";
import { getApiErrorMessage, } from "../../utils/apiError";
export default function TreatmentsPage() {
    const { data: treatments = [], isLoading, isError, error, } = useGetTreatmentsQuery();
    const [deleteTreatment, { isLoading: isDeleting, },] = useDeleteTreatmentMutation();
    const [selectedTreatment, setSelectedTreatment,] = useState(null);
    const [message, setMessage] = useState("");
    const handleDelete = async () => {
        if (!selectedTreatment) {
            return;
        }
        try {
            setMessage("");
            await deleteTreatment({
                id: selectedTreatment.id,
                treatmentPlanId: selectedTreatment.treatmentPlanId,
            }).unwrap();
            setSelectedTreatment(null);
        }
        catch (err) {
            setMessage(getApiErrorMessage(err, "Failed to delete treatment."));
        }
    };
    if (isLoading) {
        return (_jsx("div", { className: "p-6", children: "Loading treatments..." }));
    }
    if (isError) {
        return (_jsx("div", { className: "p-6", children: _jsx("div", { className: "rounded-lg bg-red-50 p-4 text-red-700", children: getApiErrorMessage(error, "Failed to load treatments.") }) }));
    }
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { className: "flex flex-col justify-between gap-4 sm:flex-row sm:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold", children: "Treatments" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Manage patient treatments." })] }), _jsx(Link, { to: "/treatments/new", className: "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700", children: "+ New Treatment" })] }), message && (_jsx("div", { className: "rounded-lg bg-red-50 p-4 text-red-700", children: message })), _jsx(TreatmentTable, { treatments: treatments, onDelete: setSelectedTreatment }), _jsx(DeleteTreatmentModal, { treatment: selectedTreatment, isDeleting: isDeleting, onConfirm: handleDelete, onCancel: () => setSelectedTreatment(null) })] }));
}
