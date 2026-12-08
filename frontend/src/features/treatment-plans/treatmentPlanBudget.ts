import type {
  TreatmentPlan,
  TreatmentPlanBudget,
  TreatmentPlanTreatment,
} from "./treatmentPlanTypes";

export function getTreatmentCost(
  treatment: TreatmentPlanTreatment,
): number {
  const cost = Number(treatment.cost);

  return Number.isFinite(cost)
    ? cost
    : 0;
}

export function calculateAllocatedAmount(
  treatments: TreatmentPlanTreatment[] = [],
): number {
  return treatments.reduce(
    (total, treatment) =>
      total + getTreatmentCost(treatment),
    0,
  );
}

export function calculateTreatmentPlanBudget(
  plan: TreatmentPlan,
): TreatmentPlanBudget {
  const planAmount =
    Number(plan.totalCost) || 0;

  const allocatedAmount =
    calculateAllocatedAmount(
      plan.treatments ?? [],
    );

  const remainingAmount = Math.max(
    0,
    planAmount - allocatedAmount,
  );

  const percentageUsed =
    planAmount > 0
      ? Math.min(
          100,
          (allocatedAmount / planAmount) *
            100,
        )
      : allocatedAmount > 0
        ? 100
        : 0;

  return {
    planAmount,
    allocatedAmount,
    remainingAmount,
    percentageUsed,
  };
}

export function canAddTreatmentToPlan(
  plan: TreatmentPlan,
  newTreatmentCost: number,
): boolean {
  const budget =
    calculateTreatmentPlanBudget(plan);

  const cost =
    Number(newTreatmentCost);

  if (
    !Number.isFinite(cost) ||
    cost < 0
  ) {
    return false;
  }

  return (
    budget.allocatedAmount + cost <=
    budget.planAmount
  );
}

export function getRemainingBudgetAfterTreatment(
  plan: TreatmentPlan,
  newTreatmentCost: number,
): number {
  const budget =
    calculateTreatmentPlanBudget(plan);

  return (
    budget.remainingAmount -
    Number(newTreatmentCost)
  );
}

export function canUpdateTreatmentCost(
  plan: TreatmentPlan,
  currentTreatmentCost: number,
  newTreatmentCost: number,
): boolean {
  const budget =
    calculateTreatmentPlanBudget(plan);

  const currentCost =
    Number(currentTreatmentCost) || 0;

  const newCost =
    Number(newTreatmentCost);

  if (
    !Number.isFinite(newCost) ||
    newCost < 0
  ) {
    return false;
  }

  const allocatedExcludingCurrent =
    budget.allocatedAmount -
    currentCost;

  return (
    allocatedExcludingCurrent +
      newCost <=
    budget.planAmount
  );
}