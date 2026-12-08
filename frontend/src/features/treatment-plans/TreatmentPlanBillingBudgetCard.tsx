import { useGetTreatmentPlanBudgetQuery } from "./treatmentPlanApi";

interface Props { planId: number; }

const money = (value: string | number) => {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `${amount.toLocaleString("en-ET", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB`
    : "Unavailable";
};

export default function TreatmentPlanBillingBudgetCard({ planId }: Props) {
  const { data, isLoading, isError, refetch } = useGetTreatmentPlanBudgetQuery(planId, { skip: !Number.isInteger(planId) || planId <= 0 });

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Billing Budget</h2>
          <p className="mt-1 text-sm text-gray-500">Invoice allocation, separate from clinical treatment costs.</p>
        </div>
        <button type="button" onClick={() => refetch()} className="rounded-md border px-3 py-2 text-sm" disabled={isLoading}>Refresh</button>
      </div>
      {isLoading ? <p className="mt-4 text-sm text-gray-500">Loading billing budget...</p>
        : isError ? <p className="mt-4 text-sm text-red-700" role="alert">Unable to load billing budget. Check your API and access permissions.</p>
        : data ? (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-gray-50 p-4"><p className="text-sm text-gray-500">Planned cost</p><p className="mt-1 text-lg font-semibold">{money(data.totalCost)}</p></div>
            <div className="rounded-lg bg-gray-50 p-4"><p className="text-sm text-gray-500">Already invoiced</p><p className="mt-1 text-lg font-semibold">{money(data.invoicedAmount)}</p></div>
            <div className="rounded-lg bg-gray-50 p-4"><p className="text-sm text-gray-500">Available to invoice</p><p className="mt-1 text-lg font-semibold">{money(data.remainingAmount)}</p></div>
            <p className="text-sm text-gray-600 sm:col-span-3">{data.canInvoice ? "This plan may accept further invoices, subject to backend validation." : "Further invoicing is unavailable for this plan."}</p>
          </div>
        ) : <p className="mt-4 text-sm text-gray-500">No billing budget returned.</p>}
    </section>
  );
}
