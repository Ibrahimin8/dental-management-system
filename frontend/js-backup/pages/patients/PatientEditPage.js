import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState, } from "react";
import { useNavigate, useParams, } from "react-router-dom";
import patientApi from "../../features/patients/patientApi";
import PatientForm from "../../features/patients/PatientForm";
const PatientEditPage = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    /**
     * Load patient.
     */
    useEffect(() => {
        const loadPatient = async () => {
            if (!id) {
                setError("Patient ID is missing.");
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                setError("");
                const data = await patientApi.getById(Number(id));
                setPatient(data);
            }
            catch (error) {
                console.error("Failed to load patient:", error);
                setError(error instanceof Error
                    ? error.message
                    : "Failed to load patient.");
            }
            finally {
                setLoading(false);
            }
        };
        loadPatient();
    }, [id]);
    /**
     * After update.
     */
    const handleSuccess = (updatedPatient) => {
        setPatient(updatedPatient);
        navigate(`/patients/${updatedPatient.id}`);
    };
    if (loading) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 p-6", children: _jsx("div", { className: "mx-auto max-w-5xl", children: _jsx("div", { className: "rounded-xl bg-white p-8 shadow-sm", children: _jsxs("div", { className: "space-y-4", children: [_jsx("div", { className: "h-8 w-48 animate-pulse rounded bg-gray-200" }), _jsx("div", { className: "h-12 animate-pulse rounded bg-gray-100" }), _jsx("div", { className: "h-12 animate-pulse rounded bg-gray-100" }), _jsx("div", { className: "h-12 animate-pulse rounded bg-gray-100" })] }) }) }) }));
    }
    if (error || !patient) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 p-6", children: _jsx("div", { className: "mx-auto max-w-5xl", children: _jsxs("div", { className: "rounded-xl border border-red-200 bg-red-50 p-6", children: [_jsx("h2", { className: "font-semibold text-red-800", children: "Unable to load patient" }), _jsx("p", { className: "mt-2 text-sm text-red-700", children: error ||
                                "Patient was not found." }), _jsx("button", { type: "button", onClick: () => navigate("/patients"), className: "mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700", children: "Back to Patients" })] }) }) }));
    }
    return (_jsx("div", { className: "min-h-screen bg-gray-50 p-4 sm:p-6", children: _jsxs("div", { className: "mx-auto max-w-5xl", children: [_jsxs("div", { className: "mb-6", children: [_jsx("button", { type: "button", onClick: () => navigate(`/patients/${patient.id}`), className: "mb-4 text-sm font-medium text-blue-600 hover:text-blue-800", children: "\u2190 Back to Patient" }), _jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Edit Patient" }), _jsxs("p", { className: "mt-1 text-sm text-gray-500", children: [patient.patientNumber, " \u2014", " ", patient.user?.firstName ?? "", " ", patient.user?.lastName ?? ""] })] }), _jsx(PatientForm, { mode: "edit", patient: patient, onSuccess: handleSuccess, onCancel: () => navigate(`/patients/${patient.id}`) })] }) }));
};
export default PatientEditPage;
