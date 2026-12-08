import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useNavigate } from "react-router-dom";
import PatientForm from "../../features/patients/PatientForm";
const PatientCreatePage = () => {
    const navigate = useNavigate();
    const handleSuccess = (patient) => {
        navigate(`/patients/${patient.id}`, {
            replace: true,
        });
    };
    return (_jsx("div", { className: "min-h-screen bg-gray-50 p-4 sm:p-6", children: _jsxs("div", { className: "mx-auto max-w-5xl", children: [_jsxs("div", { className: "mb-6", children: [_jsx("button", { type: "button", onClick: () => navigate("/patients"), className: "mb-4 text-sm font-medium text-blue-600 hover:text-blue-800", children: "\u2190 Back to Patients" }), _jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Add Patient" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Register a new dental clinic patient" })] }), _jsx(PatientForm, { mode: "create", onSuccess: handleSuccess, onCancel: () => navigate("/patients") })] }) }));
};
export default PatientCreatePage;
