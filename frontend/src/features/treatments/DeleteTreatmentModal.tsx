import type {
  Treatment,
} from "./treatmentTypes";

interface DeleteTreatmentModalProps {
  treatment: Treatment | null;

  isDeleting: boolean;

  onConfirm: () => void;

  onCancel: () => void;
}

export default function DeleteTreatmentModal({
  treatment,
  isDeleting,
  onConfirm,
  onCancel,
}: DeleteTreatmentModalProps) {
  if (!treatment) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-semibold text-gray-900">
          Delete Treatment
        </h2>

        <p className="mt-3 text-gray-600">
          Are you sure you want to delete{" "}
          <strong>
            {treatment.name}
          </strong>
          ?
        </p>

        <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm">
          <p>
            Cost:{" "}
            <strong>
              {Number(
                treatment.cost,
              ).toFixed(2)}
            </strong>
          </p>

          {treatment.treatmentPlan && (
            <p className="mt-1">
              Plan:{" "}
              <strong>
                {
                  treatment
                    .treatmentPlan
                    .name
                }
              </strong>
            </p>
          )}
        </div>

        <p className="mt-3 text-sm text-gray-500">
          Deleting this treatment will
          release its allocated budget from
          the treatment plan.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isDeleting
              ? "Deleting..."
              : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}