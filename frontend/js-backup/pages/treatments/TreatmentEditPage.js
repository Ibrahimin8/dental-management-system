import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState, } from "react";
import { Link, useNavigate, useParams, } from "react-router-dom";
import { useGetTreatmentQuery, useUpdateTreatmentMutation, } from "../../features/treatments/treatmentApi";
import { useGetDentistsQuery, } from "../../features/dentists/dentistApi";
import { useGetTreatmentPlansQuery, } from "../../features/treatment-plans/treatmentPlanApi";
import { calculateTreatmentPlanBudget, canUpdateTreatmentCost, } from "../../features/treatment-plans/treatmentPlanBudget";
import TreatmentBudgetWarning from "../../features/treatments/TreatmentBudgetWarning";
import dentalRecordApi from "../../features/dental-records/dentalRecordApi";
import { getApiErrorMessage, } from "../../utils/apiError";
export default function TreatmentEditPage() {
    const { id } = useParams();
    const treatmentId = Number(id);
    const navigate = useNavigate();
    const { data: treatment, isLoading: treatmentLoading, isError, error, } = useGetTreatmentQuery(treatmentId, {
        skip: !Number.isInteger(treatmentId) ||
            treatmentId <= 0,
    });
    const { data: dentists = [], isLoading: dentistsLoading, } = useGetDentistsQuery();
    const { data: treatmentPlans = [], isLoading: plansLoading, } = useGetTreatmentPlansQuery();
    const [updateTreatment, { isLoading: isUpdating, },] = useUpdateTreatmentMutation();
    const [dentalRecords, setDentalRecords,] = useState([]);
    const [recordsLoading, setRecordsLoading,] = useState(false);
    const [dentistId, setDentistId] = useState("");
    const [dentalRecordId, setDentalRecordId,] = useState("");
    const [treatmentPlanId, setTreatmentPlanId,] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription,] = useState("");
    const [cost, setCost] = useState("");
    const [status, setStatus] = useState("PLANNED");
    const [performedAt, setPerformedAt,] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    useEffect(() => {
        if (!treatment) {
            return;
        }
        setDentistId(String(treatment.dentistId));
        setDentalRecordId(treatment.dentalRecordId
            ? String(treatment.dentalRecordId)
            : "");
        setTreatmentPlanId(treatment.treatmentPlanId
            ? String(treatment.treatmentPlanId)
            : "");
        setName(treatment.name);
        setDescription(treatment.description || "");
        setCost(String(treatment.cost));
        setStatus(treatment.status);
        if (treatment.performedAt) {
            setPerformedAt(treatment.performedAt.slice(0, 16));
        }
    }, [treatment]);
    useEffect(() => {
        if (!dentistId) {
            setDentalRecords([]);
            return;
        }
        let cancelled = false;
        const loadRecords = async () => {
            try {
                setRecordsLoading(true);
                const records = await dentalRecordApi.getByDentist(Number(dentistId));
                if (!cancelled) {
                    setDentalRecords(records);
                }
            }
            catch {
                if (!cancelled) {
                    setDentalRecords([]);
                }
            }
            finally {
                if (!cancelled) {
                    setRecordsLoading(false);
                }
            }
        };
        loadRecords();
        return () => {
            cancelled = true;
        };
    }, [dentistId]);
    const selectedPlan = useMemo(() => {
        if (!treatmentPlanId) {
            return null;
        }
        return (treatmentPlans.find((plan) => plan.id ===
            Number(treatmentPlanId)) ?? null);
    }, [
        treatmentPlanId,
        treatmentPlans,
    ]);
    const newCost = Number(cost) || 0;
    const currentCost = Number(treatment?.cost ?? 0);
    const budget = selectedPlan
        ? calculateTreatmentPlanBudget(selectedPlan)
        : null;
    const budgetIsValid = selectedPlan
        ? canUpdateTreatmentCost(selectedPlan, currentCost, newCost)
        : true;
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!treatment) {
            return;
        }
        setErrorMessage("");
        if (!dentistId) {
            setErrorMessage("Please select a dentist.");
            return;
        }
        if (!name.trim()) {
            setErrorMessage("Please enter a treatment name.");
            return;
        }
        if (!Number.isFinite(newCost) ||
            newCost < 0) {
            setErrorMessage("Please enter a valid treatment cost.");
            return;
        }
        if (selectedPlan &&
            !budgetIsValid) {
            setErrorMessage("The new treatment cost exceeds the available treatment plan budget.");
            return;
        }
        try {
            await updateTreatment({
                id: treatment.id,
                body: {
                    dentistId: Number(dentistId),
                    dentalRecordId: dentalRecordId
                        ? Number(dentalRecordId)
                        : null,
                    treatmentPlanId: treatmentPlanId
                        ? Number(treatmentPlanId)
                        : null,
                    name: name.trim(),
                    description: description.trim() ||
                        undefined,
                    cost: newCost,
                    status,
                    performedAt: performedAt
                        ? new Date(performedAt).toISOString()
                        : null,
                },
                previousTreatmentPlanId: treatment.treatmentPlanId,
            }).unwrap();
            navigate(`/treatments/${treatment.id}`);
        }
        catch (err) {
            setErrorMessage(getApiErrorMessage(err, "Failed to update treatment."));
        }
    };
    if (treatmentLoading) {
        return (_jsx("div", { className: "p-6", children: "Loading treatment..." }));
    }
    if (isError ||
        !treatment) {
        return (_jsx("div", { className: "p-6", children: _jsx("div", { className: "rounded-lg bg-red-50 p-4 text-red-700", children: getApiErrorMessage(error, "Treatment not found.") }) }));
    }
    return (_jsxs("div", { className: "mx-auto max-w-4xl space-y-6 p-6", children: [_jsxs("div", { children: [_jsx(Link, { to: `/treatments/${treatment.id}`, className: "text-sm text-blue-600 hover:underline", children: "\u2190 Treatment" }), _jsx("h1", { className: "mt-2 text-2xl font-bold", children: "Edit Treatment" })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-6 rounded-xl border bg-white p-6 shadow-sm", children: [errorMessage && (_jsx("div", { className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: errorMessage })), _jsxs("div", { children: [_jsx("label", { className: "mb-2 block text-sm font-medium", children: "Dentist" }), _jsxs("select", { value: dentistId, onChange: (event) => setDentistId(event.target.value), disabled: dentistsLoading, className: "w-full rounded-lg border px-3 py-2", required: true, children: [_jsx("option", { value: "", children: "Select dentist" }), dentists.map((dentist) => {
                                        const user = dentist.user;
                                        const dentistName = user
                                            ? `${user.firstName} ${user.lastName}`
                                            : `Dentist #${dentist.id}`;
                                        return (_jsx("option", { value: dentist.id, children: dentistName }, dentist.id));
                                    })] })] }), _jsxs("div", { children: [_jsx("label", { className: "mb-2 block text-sm font-medium", children: "Dental Record" }), _jsxs("select", { value: dentalRecordId, onChange: (event) => setDentalRecordId(event.target.value), disabled: !dentistId ||
                                    recordsLoading, className: "w-full rounded-lg border px-3 py-2", children: [_jsx("option", { value: "", children: !dentistId
                                            ? "Select dentist first"
                                            : recordsLoading
                                                ? "Loading records..."
                                                : "No dental record" }), dentalRecords.map((record) => (_jsxs("option", { value: record.id, children: ["Record #", record.id, record.toothNumber
                                                ? ` — Tooth ${record.toothNumber}`
                                                : ""] }, record.id)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "mb-2 block text-sm font-medium", children: "Treatment Plan" }), _jsxs("select", { value: treatmentPlanId, onChange: (event) => setTreatmentPlanId(event.target.value), disabled: plansLoading, className: "w-full rounded-lg border px-3 py-2", children: [_jsx("option", { value: "", children: "No treatment plan" }), treatmentPlans
                                        .filter((plan) => plan.status ===
                                        "ACTIVE" ||
                                        plan.id ===
                                            treatment.treatmentPlanId)
                                        .map((plan) => (_jsxs("option", { value: plan.id, children: [plan.name, " \u2014", " ", Number(plan.totalCost).toFixed(2)] }, plan.id)))] })] }), selectedPlan &&
                        budget && (_jsx(TreatmentBudgetWarning, { remainingBudget: budget.remainingAmount +
                            currentCost, treatmentCost: newCost })), _jsxs("div", { children: [_jsx("label", { className: "mb-2 block text-sm font-medium", children: "Treatment Name" }), _jsx("input", { type: "text", value: name, onChange: (event) => setName(event.target.value), className: "w-full rounded-lg border px-3 py-2", required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "mb-2 block text-sm font-medium", children: "Description" }), _jsx("textarea", { value: description, onChange: (event) => setDescription(event.target.value), rows: 4, className: "w-full rounded-lg border px-3 py-2" })] }), _jsxs("div", { children: [_jsx("label", { className: "mb-2 block text-sm font-medium", children: "Cost" }), _jsx("input", { type: "number", min: "0", step: "0.01", value: cost, onChange: (event) => setCost(event.target.value), className: "w-full rounded-lg border px-3 py-2", required: true }), selectedPlan &&
                                budget && (_jsxs("p", { className: "mt-2 text-sm text-gray-500", children: ["Available after excluding current treatment:", " ", _jsx("strong", { children: (budget.remainingAmount +
                                            currentCost).toFixed(2) })] }))] }), _jsxs("div", { children: [_jsx("label", { className: "mb-2 block text-sm font-medium", children: "Status" }), _jsxs("select", { value: status, onChange: (event) => setStatus(event.target
                                    .value), className: "w-full rounded-lg border px-3 py-2", children: [_jsx("option", { value: "PLANNED", children: "PLANNED" }), _jsx("option", { value: "IN_PROGRESS", children: "IN_PROGRESS" }), _jsx("option", { value: "COMPLETED", children: "COMPLETED" }), _jsx("option", { value: "CANCELLED", children: "CANCELLED" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "mb-2 block text-sm font-medium", children: "Performed At" }), _jsx("input", { type: "datetime-local", value: performedAt, onChange: (event) => setPerformedAt(event.target.value), className: "w-full rounded-lg border px-3 py-2" })] }), _jsxs("div", { className: "flex justify-end gap-3 border-t pt-6", children: [_jsx(Link, { to: `/treatments/${treatment.id}`, className: "rounded-lg border px-5 py-2", children: "Cancel" }), _jsx("button", { type: "submit", disabled: isUpdating ||
                                    !budgetIsValid, className: "rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: isUpdating
                                    ? "Saving..."
                                    : "Save Changes" })] })] })] }));
}
