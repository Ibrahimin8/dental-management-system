import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import patientApi from "../../features/patients/patientApi";
import PatientTable from "../../features/patients/PatientTable";
const PatientsPage = () => {
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(null);
    /**
     * Load patients.
     */
    const loadPatients = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await patientApi.getAll();
            setPatients(data);
        }
        catch (error) {
            console.error("Failed to load patients:", error);
            setError(error instanceof Error
                ? error.message
                : "Failed to load patients.");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadPatients();
    }, []);
    /**
     * Search and filter.
     */
    const filteredPatients = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();
        return patients.filter((patient) => {
            const patientNumber = patient.patientNumber
                ?.toLowerCase() ?? "";
            const firstName = patient.user?.firstName
                ?.toLowerCase() ?? "";
            const lastName = patient.user?.lastName
                ?.toLowerCase() ?? "";
            const fullName = `${firstName} ${lastName}`.trim();
            const matchesSearch = !search ||
                patientNumber.includes(search) ||
                firstName.includes(search) ||
                lastName.includes(search) ||
                fullName.includes(search);
            const active = patient.isActive !== false;
            const matchesStatus = statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" &&
                    active) ||
                (statusFilter === "INACTIVE" &&
                    !active);
            return (matchesSearch &&
                matchesStatus);
        });
    }, [
        patients,
        searchTerm,
        statusFilter,
    ]);
    /**
     * Statistics.
     */
    const totalPatients = patients.length;
    const activePatients = patients.filter((patient) => patient.isActive !== false).length;
    const inactivePatients = patients.filter((patient) => patient.isActive === false).length;
    /**
     * View patient.
     */
    const handleView = (patient) => {
        navigate(`/patients/${patient.id}`);
    };
    /**
     * Edit patient.
     */
    const handleEdit = (patient) => {
        navigate(`/patients/${patient.id}/edit`);
    };
    /**
     * Deactivate patient.
     */
    const handleDelete = async (patient) => {
        const name = `${patient.user?.firstName ?? ""} ${patient.user?.lastName ?? ""}`.trim() ||
            patient.patientNumber;
        const confirmed = window.confirm(`Are you sure you want to deactivate ${name}?`);
        if (!confirmed) {
            return;
        }
        try {
            setActionLoading(patient.id);
            setError("");
            await patientApi.deactivate(patient.id);
            setPatients((current) => current.map((item) => item.id === patient.id
                ? {
                    ...item,
                    isActive: false,
                    user: item.user
                        ? {
                            ...item.user,
                            isActive: false,
                        }
                        : item.user,
                }
                : item));
        }
        catch (error) {
            console.error("Failed to deactivate patient:", error);
            setError(error instanceof Error
                ? error.message
                : "Failed to deactivate patient.");
        }
        finally {
            setActionLoading(null);
        }
    };
    /**
     * Activate patient.
     */
    const handleActivate = async (patient) => {
        const name = `${patient.user?.firstName ?? ""} ${patient.user?.lastName ?? ""}`.trim() ||
            patient.patientNumber;
        const confirmed = window.confirm(`Are you sure you want to activate ${name}?`);
        if (!confirmed) {
            return;
        }
        try {
            setActionLoading(patient.id);
            setError("");
            await patientApi.activate(patient.id);
            setPatients((current) => current.map((item) => item.id === patient.id
                ? {
                    ...item,
                    isActive: true,
                    user: item.user
                        ? {
                            ...item.user,
                            isActive: true,
                        }
                        : item.user,
                }
                : item));
        }
        catch (error) {
            console.error("Failed to activate patient:", error);
            setError(error instanceof Error
                ? error.message
                : "Failed to activate patient.");
        }
        finally {
            setActionLoading(null);
        }
    };
    return (_jsx("div", { className: "min-h-screen bg-gray-50 p-4 sm:p-6", children: _jsxs("div", { className: "mx-auto max-w-7xl", children: [_jsxs("div", { className: "mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Patients" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Manage dental clinic patients" })] }), _jsxs("button", { type: "button", onClick: () => navigate("/patients/new"), className: "inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700", children: [_jsx("span", { className: "mr-2 text-lg", children: "+" }), "Add Patient"] })] }), error && (_jsxs("div", { className: "mb-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium text-red-800", children: "Error" }), _jsx("p", { className: "mt-1 text-sm text-red-700", children: error })] }), _jsx("button", { type: "button", onClick: loadPatients, className: "rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-200", children: "Retry" })] })), _jsxs("div", { className: "mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3", children: [_jsxs("div", { className: "rounded-xl bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm font-medium text-gray-500", children: "Total Patients" }), _jsx("p", { className: "mt-2 text-3xl font-bold text-gray-900", children: totalPatients })] }), _jsxs("div", { className: "rounded-xl bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm font-medium text-gray-500", children: "Active Patients" }), _jsx("p", { className: "mt-2 text-3xl font-bold text-green-600", children: activePatients })] }), _jsxs("div", { className: "rounded-xl bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm font-medium text-gray-500", children: "Inactive Patients" }), _jsx("p", { className: "mt-2 text-3xl font-bold text-gray-500", children: inactivePatients })] })] }), _jsxs("div", { className: "mb-6 rounded-xl bg-white p-4 shadow-sm", children: [_jsxs("div", { className: "flex flex-col gap-4 md:flex-row", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx("svg", { className: "absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M21 21l-4.35-4.35m2.35-5.65a8 8 0 11-16 0 8 8 0 0116 0z" }) }), _jsx("input", { type: "text", value: searchTerm, onChange: (event) => setSearchTerm(event.target.value), placeholder: "Search patient number, first name or last name...", className: "w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" })] }), _jsxs("select", { value: statusFilter, onChange: (event) => setStatusFilter(event.target.value), className: "rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 md:w-48", children: [_jsx("option", { value: "ALL", children: "All Status" }), _jsx("option", { value: "ACTIVE", children: "Active" }), _jsx("option", { value: "INACTIVE", children: "Inactive" })] }), (searchTerm ||
                                    statusFilter !== "ALL") && (_jsx("button", { type: "button", onClick: () => {
                                        setSearchTerm("");
                                        setStatusFilter("ALL");
                                    }, className: "rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50", children: "Clear" }))] }), _jsxs("p", { className: "mt-3 text-sm text-gray-500", children: ["Showing", " ", _jsx("span", { className: "font-semibold text-gray-700", children: filteredPatients.length }), " ", "of", " ", _jsx("span", { className: "font-semibold text-gray-700", children: patients.length }), " ", "patients"] })] }), _jsx(PatientTable, { patients: filteredPatients, loading: loading, actionLoading: actionLoading, onView: handleView, onEdit: handleEdit, onDelete: handleDelete, onActivate: handleActivate })] }) }));
};
export default PatientsPage;
