import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useGetDiagnosesQuery, useDeleteDiagnosisMutation, } from "../../features/diagnoses/diagnosisApi";
import DiagnosisTable from "../../features/diagnoses/DiagnosisTable";
import DeleteDiagnosisModal from "../../features/diagnoses/DeleteDiagnosisModal";
import { getApiErrorMessage, } from "../../utils/apiError";
export default function DiagnosesPage() {
    const { data: diagnoses = [], isLoading, isError, error, } = useGetDiagnosesQuery();
    const [deleteDiagnosis, { isLoading: isDeleting, },] = useDeleteDiagnosisMutation();
    const [selectedDiagnosis, setSelectedDiagnosis,] = useState(null);
    const [message, setMessage] = useState("");
    const handleDelete = async () => {
        if (!selectedDiagnosis) {
            return;
        }
        try {
            setMessage("");
            await deleteDiagnosis({
                id: selectedDiagnosis.id,
                patientId: selectedDiagnosis.patientId,
            }).unwrap();
            setSelectedDiagnosis(null);
        }
        catch (err) {
            setMessage(getApiErrorMessage(err, "Failed to delete diagnosis."));
        }
    };
    if (isLoading) {
        return (_jsx("div", { className: "p-6", children: "Loading diagnoses..." }));
    }
    if (isError) {
        return (_jsx("div", { className: "p-6", children: _jsx("div", { className: "rounded-lg bg-red-50 p-4 text-red-700", children: getApiErrorMessage(error, "Failed to load diagnoses.") }) }));
    }
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { className: "flex flex-col justify-between gap-4 sm:flex-row sm:items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Diagnoses" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Clinical diagnoses recorded during patient visits." })] }), _jsx(Link, { to: "/diagnoses/new", className: "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700", children: "+ New Diagnosis" })] }), message && (_jsx("div", { className: "rounded-lg bg-red-50 p-4 text-red-700", children: message })), _jsx(DiagnosisTable, { diagnoses: diagnoses, onDelete: setSelectedDiagnosis }), _jsx(DeleteDiagnosisModal, { diagnosis: selectedDiagnosis, isDeleting: isDeleting, onConfirm: handleDelete, onCancel: () => setSelectedDiagnosis(null) })] }));
}
