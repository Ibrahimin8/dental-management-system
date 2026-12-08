import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState, } from "react";
import { useNavigate, useParams, } from "react-router-dom";
import patientApi from "../../features/patients/patientApi";
const PatientDetailsPage = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);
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
     * Deactivate.
     */
    const handleDeactivate = async () => {
        if (!patient) {
            return;
        }
        const name = `${patient.user?.firstName ?? ""} ${patient.user?.lastName ?? ""}`.trim() ||
            patient.patientNumber;
        const confirmed = window.confirm(`Are you sure you want to deactivate ${name}?`);
        if (!confirmed) {
            return;
        }
        try {
            setActionLoading(true);
            const response = await patientApi.deactivate(patient.id);
            setPatient(response.patient);
        }
        catch (error) {
            setError(error instanceof Error
                ? error.message
                : "Failed to deactivate patient.");
        }
        finally {
            setActionLoading(false);
        }
    };
    /**
     * Activate.
     */
    const handleActivate = async () => {
        if (!patient) {
            return;
        }
        const name = `${patient.user?.firstName ?? ""} ${patient.user?.lastName ?? ""}`.trim() ||
            patient.patientNumber;
        const confirmed = window.confirm(`Are you sure you want to activate ${name}?`);
        if (!confirmed) {
            return;
        }
        try {
            setActionLoading(true);
            const response = await patientApi.activate(patient.id);
            setPatient(response.patient);
        }
        catch (error) {
            setError(error instanceof Error
                ? error.message
                : "Failed to activate patient.");
        }
        finally {
            setActionLoading(false);
        }
    };
    if (loading) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 p-6", children: _jsx("div", { className: "mx-auto max-w-6xl", children: _jsx("div", { className: "rounded-xl bg-white p-8 shadow-sm", children: _jsxs("div", { className: "space-y-5", children: [_jsx("div", { className: "h-10 w-64 animate-pulse rounded bg-gray-200" }), _jsx("div", { className: "h-32 animate-pulse rounded bg-gray-100" }), _jsx("div", { className: "h-48 animate-pulse rounded bg-gray-100" })] }) }) }) }));
    }
    if (error || !patient) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 p-6", children: _jsx("div", { className: "mx-auto max-w-6xl", children: _jsxs("div", { className: "rounded-xl border border-red-200 bg-red-50 p-6", children: [_jsx("h2", { className: "font-semibold text-red-800", children: "Patient not found" }), _jsx("p", { className: "mt-2 text-sm text-red-700", children: error ||
                                "The requested patient could not be found." }), _jsx("button", { type: "button", onClick: () => navigate("/patients"), className: "mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700", children: "Back to Patients" })] }) }) }));
    }
    /**
     * IMPORTANT:
     *
     * Names come from patient.user.
     */
    const firstName = patient.user?.firstName ?? "";
    const lastName = patient.user?.lastName ?? "";
    const email = patient.user?.email ?? "—";
    const phone = patient.user?.phone ?? "—";
    const fullName = `${firstName} ${lastName}`.trim() ||
        "Unnamed Patient";
    /**
     * Safe initials.
     *
     * This prevents:
     * "Cannot read properties of undefined
     * (reading 'charAt')"
     */
    const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`
        .toUpperCase() || "?";
    const isActive = patient.isActive !== false;
    return (_jsx("div", { className: "min-h-screen bg-gray-50 p-4 sm:p-6", children: _jsxs("div", { className: "mx-auto max-w-6xl", children: [_jsxs("div", { className: "mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between", children: [_jsxs("div", { children: [_jsx("button", { type: "button", onClick: () => navigate("/patients"), className: "mb-3 text-sm font-medium text-blue-600 hover:text-blue-800", children: "\u2190 Back to Patients" }), _jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Patient Details" })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { type: "button", onClick: () => navigate(`/patients/${patient.id}/edit`), className: "rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-600", children: "Edit Patient" }), isActive ? (_jsx("button", { type: "button", disabled: actionLoading, onClick: handleDeactivate, className: "rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50", children: actionLoading
                                        ? "Processing..."
                                        : "Deactivate" })) : (_jsx("button", { type: "button", disabled: actionLoading, onClick: handleActivate, className: "rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50", children: actionLoading
                                        ? "Processing..."
                                        : "Activate" }))] })] }), _jsx("div", { className: "mb-6 rounded-xl bg-white p-6 shadow-sm", children: _jsxs("div", { className: "flex flex-col gap-5 sm:flex-row sm:items-center", children: [_jsx("div", { className: "flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700", children: initials }), _jsxs("div", { className: "flex-1", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: fullName }), isActive ? (_jsx("span", { className: "rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700", children: "Active" })) : (_jsx("span", { className: "rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600", children: "Inactive" }))] }), _jsx("p", { className: "mt-1 text-sm font-medium text-blue-600", children: patient.patientNumber }), _jsxs("p", { className: "mt-1 text-sm text-gray-500", children: ["Patient ID: ", patient.id] })] })] }) }), _jsxs("div", { className: "mb-6 rounded-xl bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "mb-5 text-lg font-semibold text-gray-900", children: "Personal Information" }), _jsxs("div", { className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3", children: [_jsx(InfoItem, { label: "Patient Number", value: patient.patientNumber }), _jsx(InfoItem, { label: "First Name", value: firstName || "—" }), _jsx(InfoItem, { label: "Last Name", value: lastName || "—" }), _jsx(InfoItem, { label: "Email", value: email }), _jsx(InfoItem, { label: "Phone", value: phone }), _jsx(InfoItem, { label: "Gender", value: patient.gender ?? "—" }), _jsx(InfoItem, { label: "Date of Birth", value: patient.dateOfBirth
                                        ? new Date(patient.dateOfBirth).toLocaleDateString()
                                        : "—" }), _jsx(InfoItem, { label: "Blood Type", value: patient.bloodType ?? "—" }), _jsx(InfoItem, { label: "Occupation", value: patient.occupation ?? "—" })] })] }), _jsxs("div", { className: "mb-6 rounded-xl bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "mb-5 text-lg font-semibold text-gray-900", children: "Address" }), _jsxs("div", { className: "grid grid-cols-1 gap-5 sm:grid-cols-2", children: [_jsx(InfoItem, { label: "Address", value: patient.address ?? "—" }), _jsx(InfoItem, { label: "City", value: patient.city ?? "—" })] })] }), _jsxs("div", { className: "mb-6 rounded-xl bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "mb-5 text-lg font-semibold text-gray-900", children: "Emergency Contact" }), _jsxs("div", { className: "grid grid-cols-1 gap-5 sm:grid-cols-2", children: [_jsx(InfoItem, { label: "Contact Name", value: patient.emergencyContact ??
                                        "—" }), _jsx(InfoItem, { label: "Contact Phone", value: patient.emergencyPhone ??
                                        "—" })] })] }), _jsxs("div", { className: "mb-6 rounded-xl bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "mb-5 text-lg font-semibold text-gray-900", children: "Medical Information" }), _jsxs("div", { className: "space-y-5", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-gray-500", children: "Allergies" }), _jsx("p", { className: "mt-1 whitespace-pre-wrap text-sm text-gray-800", children: patient.allergies ||
                                                "No allergies recorded." })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-gray-500", children: "Notes" }), _jsx("p", { className: "mt-1 whitespace-pre-wrap text-sm text-gray-800", children: patient.notes ||
                                                "No notes recorded." })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", children: [_jsx(SummaryCard, { label: "Appointments", value: patient.appointments
                                ?.length ?? 0 }), _jsx(SummaryCard, { label: "Dental Records", value: patient.dentalRecords
                                ?.length ?? 0 }), _jsx(SummaryCard, { label: "Treatment Plans", value: patient.treatmentPlans
                                ?.length ?? 0 }), _jsx(SummaryCard, { label: "Invoices", value: patient.invoices?.length ?? 0 })] })] }) }));
};
const InfoItem = ({ label, value, }) => {
    return (_jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-400", children: label }), _jsx("p", { className: "mt-1 text-sm font-medium text-gray-800", children: value })] }));
};
const SummaryCard = ({ label, value, }) => {
    return (_jsxs("div", { className: "rounded-xl bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm font-medium text-gray-500", children: label }), _jsx("p", { className: "mt-2 text-2xl font-bold text-gray-900", children: value })] }));
};
export default PatientDetailsPage;
