import type { TreatmentPlan } from "./treatmentPlanTypes";

import {
  calculateTreatmentPlanBudget,
} from "./treatmentPlanBudget";

interface TreatmentPlanBudgetCardProps {
  plan: TreatmentPlan;
}

export default function TreatmentPlanBudgetCard({
  plan,
}: TreatmentPlanBudgetCardProps) {
  const budget =
    calculateTreatmentPlanBudget(plan);

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Treatment Budget
          </h3>

          <p className="text-sm text-gray-500">
            {plan.name}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            plan.status === "ACTIVE"
              ? "bg-green-100 text-green-700"
              : plan.status === "COMPLETED"
                ? "bg-blue-100 text-blue-700"
                : "bg-red-100 text-red-700"
          }`}
        >
          {plan.status}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">
            Plan Amount
          </p>

          <p className="mt-1 text-xl font-bold">
            {budget.planAmount.toFixed(2)}
          </p>
        </div>

        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">
            Allocated
          </p>

          <p className="mt-1 text-xl font-bold">
            {budget.allocatedAmount.toFixed(2)}
          </p>
        </div>

        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">
            Remaining
          </p>

          <p
            className={`mt-1 text-xl font-bold ${
              budget.remainingAmount <= 0
                ? "text-red-600"
                : "text-green-600"
            }`}
          >
            {budget.remainingAmount.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-gray-500">
            Budget Used
          </span>

          <span className="font-medium">
            {budget.percentageUsed.toFixed(1)}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-gray-200">
          <div
            className={`h-full transition-all ${
              budget.percentageUsed >= 100
                ? "bg-red-500"
                : budget.percentageUsed >= 80
                  ? "bg-yellow-500"
                  : "bg-green-500"
            }`}
            style={{
              width: `${budget.percentageUsed}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}