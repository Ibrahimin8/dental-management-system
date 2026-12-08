import type {
  Diagnosis,
} from "./diagnosisTypes";

interface DeleteDiagnosisModalProps {
  diagnosis: Diagnosis | null;

  isDeleting: boolean;

  onConfirm: () => void;

  onCancel: () => void;
}

export default function DeleteDiagnosisModal({
  diagnosis,
  isDeleting,
  onConfirm,
  onCancel,
}: DeleteDiagnosisModalProps) {
  if (!diagnosis) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-semibold text-gray-900">
          Delete Diagnosis
        </h2>

        <p className="mt-3 text-gray-600">
          Are you sure you want to delete
          diagnosis{" "}
          <strong>
            {diagnosis.code}
          </strong>
          ?
        </p>

        <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm">
          <p>
            Description:{" "}
            <strong>
              {
                diagnosis.description
              }
            </strong>
          </p>

          <p className="mt-1">
            Appointment:{" "}
            <strong>
              #{diagnosis.appointmentId}
            </strong>
          </p>
        </div>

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
