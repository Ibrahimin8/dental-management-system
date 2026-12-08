import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState, } from "react";
import { Link } from "react-router-dom";
import TreatmentPlanTable from "../../features/treatment-plans/TreatmentPlanTable";
import DeleteTreatmentPlanModal from "../../features/treatment-plans/DeleteTreatmentPlanModal";
import { useDeleteTreatmentPlanMutation, useGetTreatmentPlansQuery, } from "../../features/treatment-plans/treatmentPlanApi";
/**
 * ============================================================
 * ERROR HELPER
 * ============================================================
 */
function getErrorMessage(error, fallback) {
    if (error instanceof Error) {
        return error.message;
    }
    if (typeof error === "object" &&
        error !== null) {
        const possibleError = error;
        const message = possibleError.message ??
            possibleError.data?.message;
        if (Array.isArray(message)) {
            return message.join(", ");
        }
        if (typeof message === "string") {
            return message;
        }
    }
    return fallback;
}
/**
 * ============================================================
 * PATIENT NAME HELPER
 * ============================================================
 */
function getPatientName(plan) {
    const firstName = plan.patient?.user?.firstName ?? "";
    const lastName = plan.patient?.user?.lastName ?? "";
    const fullName = `${firstName} ${lastName}`.trim();
    return (fullName ||
        `Patient #${plan.patientId}`);
}
/**
 * ============================================================
 * COMPONENT
 * ============================================================
 */
export default function TreatmentPlansPage() {
    /**
     * ==========================================================
     * RTK QUERY
     * ==========================================================
     */
    const { data: treatmentPlans = [], isLoading, isFetching, isError, error, refetch, } = useGetTreatmentPlansQuery();
    /**
     * ==========================================================
     * DELETE MUTATION
     * ==========================================================
     */
    const [deleteTreatmentPlan, { isLoading: isDeleting, },] = useDeleteTreatmentPlanMutation();
    /**
     * ==========================================================
     * LOCAL STATE
     * ==========================================================
     */
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter,] = useState("ALL");
    const [selectedPlan, setSelectedPlan,] = useState(null);
    const [pageError, setPageError,] = useState("");
    const [successMessage, setSuccessMessage,] = useState("");
    /**
     * ==========================================================
     * FILTER TREATMENT PLANS
     * ==========================================================
     */
    const filteredPlans = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();
        return treatmentPlans.filter((plan) => {
            /**
             * Status filter.
             */
            if (statusFilter !== "ALL" &&
                plan.status !== statusFilter) {
                return false;
            }
            /**
             * Search.
             */
            if (!normalizedSearch) {
                return true;
            }
            const patientName = getPatientName(plan);
            const patientNumber = plan.patient
                ?.patientNumber ?? "";
            const planName = plan.name ?? "";
            const description = plan.description ?? "";
            const appointmentId = String(plan.appointmentId ?? "");
            const appointmentReason = plan.appointment
                ?.reason ?? "";
            const appointmentStatus = plan.appointment
                ?.status ?? "";
            const searchableText = [
                planName,
                description,
                patientName,
                patientNumber,
                appointmentId,
                appointmentReason,
                appointmentStatus,
                plan.status,
            ]
                .join(" ")
                .toLowerCase();
            return searchableText.includes(normalizedSearch);
        });
    }, [
        treatmentPlans,
        search,
        statusFilter,
    ]);
    /**
     * ==========================================================
     * DELETE PLAN
     * ==========================================================
     */
    async function handleDelete() {
        if (!selectedPlan) {
            return;
        }
        try {
            setPageError("");
            setSuccessMessage("");
            await deleteTreatmentPlan(selectedPlan.id).unwrap();
            setSuccessMessage(`Treatment plan "${selectedPlan.name}" was deleted successfully.`);
            setSelectedPlan(null);
            /**
             * RTK Query invalidates the LIST tag, so the query
             * refreshes automatically.
             */
        }
        catch (error) {
            setPageError(getErrorMessage(error, "Failed to delete treatment plan."));
        }
    }
    /**
     * ==========================================================
     * CLEAR FILTERS
     * ==========================================================
     */
    function clearFilters() {
        setSearch("");
        setStatusFilter("ALL");
    }
    /**
     * ==========================================================
     * LOADING STATE
     * ==========================================================
     */
    if (isLoading) {
        return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Treatment Plans" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Loading treatment plans..." })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm", children: [_jsx("div", { className: "mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" }), _jsx("p", { className: "mt-4 text-sm text-gray-500", children: "Loading treatment plans..." })] })] }));
    }
    /**
     * ==========================================================
     * ERROR STATE
     * ==========================================================
     */
    if (isError) {
        return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Treatment Plans" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Manage patient treatment plans and budgets." })] }), _jsxs("div", { className: "rounded-xl border border-red-200 bg-red-50 p-6", children: [_jsx("h2", { className: "text-base font-semibold text-red-800", children: "Unable to load treatment plans" }), _jsx("p", { className: "mt-2 text-sm text-red-700", children: getErrorMessage(error, "Failed to load treatment plans.") }), _jsx("button", { type: "button", onClick: () => {
                                setPageError("");
                                setSuccessMessage("");
                                refetch();
                            }, className: "mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700", children: "Try Again" })] })] }));
    }
    /**
     * ==========================================================
     * SUMMARY COUNTS
     * ==========================================================
     */
    const totalPlans = treatmentPlans.length;
    const activePlans = treatmentPlans.filter((plan) => plan.status === "ACTIVE").length;
    const completedPlans = treatmentPlans.filter((plan) => plan.status === "COMPLETED").length;
    const cancelledPlans = treatmentPlans.filter((plan) => plan.status === "CANCELLED").length;
    /**
     * ==========================================================
     * RENDER
     * ==========================================================
     */
    return (_jsxs("div", { className: "space-y-6 p-6", children: [_jsxs("div", { className: "flex flex-col gap-4 md:flex-row md:items-center md:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "Treatment Plans" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Manage patient treatment plans, appointments, treatments, and budgets." })] }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx("button", { type: "button", onClick: () => {
                                    setPageError("");
                                    setSuccessMessage("");
                                    refetch();
                                }, disabled: isFetching, className: "rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50", children: isFetching
                                    ? "Refreshing..."
                                    : "Refresh" }), _jsx(Link, { to: "/treatment-plans/new", className: "rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700", children: "+ New Treatment Plan" })] })] }), successMessage && (_jsx("div", { role: "status", className: "rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700", children: successMessage })), pageError && (_jsx("div", { role: "alert", className: "rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700", children: pageError })), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4", children: [_jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm font-medium text-gray-500", children: "Total Plans" }), _jsx("p", { className: "mt-2 text-2xl font-bold text-gray-900", children: totalPlans })] }), _jsxs("div", { className: "rounded-xl border border-green-200 bg-green-50 p-5 shadow-sm", children: [_jsx("p", { className: "text-sm font-medium text-green-700", children: "Active Plans" }), _jsx("p", { className: "mt-2 text-2xl font-bold text-green-800", children: activePlans })] }), _jsxs("div", { className: "rounded-xl border border-blue-200 bg-blue-50 p-5 shadow-sm", children: [_jsx("p", { className: "text-sm font-medium text-blue-700", children: "Completed Plans" }), _jsx("p", { className: "mt-2 text-2xl font-bold text-blue-800", children: completedPlans })] }), _jsxs("div", { className: "rounded-xl border border-red-200 bg-red-50 p-5 shadow-sm", children: [_jsx("p", { className: "text-sm font-medium text-red-700", children: "Cancelled Plans" }), _jsx("p", { className: "mt-2 text-2xl font-bold text-red-800", children: cancelledPlans })] })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-5 shadow-sm", children: [_jsxs("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-[1fr_220px_auto]", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "treatment-plan-search", className: "mb-1.5 block text-sm font-medium text-gray-700", children: "Search" }), _jsx("input", { id: "treatment-plan-search", type: "text", value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Search plan, patient, appointment, reason...", className: "w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "treatment-plan-status", className: "mb-1.5 block text-sm font-medium text-gray-700", children: "Status" }), _jsxs("select", { id: "treatment-plan-status", value: statusFilter, onChange: (event) => setStatusFilter(event.target
                                            .value), className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100", children: [_jsx("option", { value: "ALL", children: "All Statuses" }), _jsx("option", { value: "ACTIVE", children: "Active" }), _jsx("option", { value: "COMPLETED", children: "Completed" }), _jsx("option", { value: "CANCELLED", children: "Cancelled" })] })] }), _jsx("div", { className: "flex items-end", children: _jsx("button", { type: "button", onClick: clearFilters, disabled: !search &&
                                        statusFilter === "ALL", className: "w-full rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto", children: "Clear Filters" }) })] }), _jsxs("div", { className: "mt-4 flex flex-col gap-1 border-t border-gray-100 pt-4 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("span", { children: ["Showing", " ", _jsx("span", { className: "font-medium text-gray-900", children: filteredPlans.length }), " ", "of", " ", _jsx("span", { className: "font-medium text-gray-900", children: totalPlans }), " ", "treatment plans"] }), (search ||
                                statusFilter !== "ALL") && (_jsx("span", { children: "Filters applied" }))] })] }), filteredPlans.length === 0 &&
                treatmentPlans.length > 0 ? (_jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "No matching treatment plans" }), _jsx("p", { className: "mt-2 text-sm text-gray-500", children: "Try changing your search text or status filter." }), _jsx("button", { type: "button", onClick: clearFilters, className: "mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700", children: "Clear Filters" })] })) : (_jsx(TreatmentPlanTable, { plans: filteredPlans, onDelete: (plan) => {
                    setPageError("");
                    setSuccessMessage("");
                    setSelectedPlan(plan);
                } })), _jsx(DeleteTreatmentPlanModal, { plan: selectedPlan, isDeleting: isDeleting, onConfirm: handleDelete, onCancel: () => {
                    if (!isDeleting) {
                        setSelectedPlan(null);
                    }
                } })] }));
}
