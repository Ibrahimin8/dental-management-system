interface TreatmentBudgetWarningProps {
  remainingBudget: number;
  treatmentCost: number;
}

export default function TreatmentBudgetWarning({
  remainingBudget,
  treatmentCost,
}: TreatmentBudgetWarningProps) {
  if (treatmentCost <= remainingBudget) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-4">
        <p className="text-sm font-medium text-green-800">
          Treatment fits within the plan budget.
        </p>

        <p className="mt-1 text-sm text-green-700">
          Remaining after this treatment:{" "}
          <strong>
            {(
              remainingBudget -
              treatmentCost
            ).toFixed(2)}
          </strong>
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4">
      <p className="text-sm font-medium text-red-800">
        Treatment exceeds the available budget.
      </p>

      <p className="mt-1 text-sm text-red-700">
        Available:{" "}
        <strong>
          {remainingBudget.toFixed(2)}
        </strong>
      </p>

      <p className="text-sm text-red-700">
        Treatment cost:{" "}
        <strong>
          {treatmentCost.toFixed(2)}
        </strong>
      </p>
    </div>
  );
}