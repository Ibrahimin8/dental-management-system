import { useState } from "react";

import { Link } from "react-router-dom";

import {
  useGetTreatmentsQuery,
  useDeleteTreatmentMutation,
} from "../../features/treatments/treatmentApi";

import type {
  Treatment,
} from "../../features/treatments/treatmentTypes";

import TreatmentTable from "../../features/treatments/TreatmentTable";

import DeleteTreatmentModal from "../../features/treatments/DeleteTreatmentModal";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function TreatmentsPage() {
  const {
    data: treatments = [],
    isLoading,
    isError,
    error,
  } = useGetTreatmentsQuery();

  const [
    deleteTreatment,
    {
      isLoading: isDeleting,
    },
  ] =
    useDeleteTreatmentMutation();

  const [
    selectedTreatment,
    setSelectedTreatment,
  ] =
    useState<Treatment | null>(
      null,
    );

  const [message, setMessage] =
    useState("");

  const handleDelete =
    async () => {
      if (!selectedTreatment) {
        return;
      }

      try {
        setMessage("");

        await deleteTreatment({
          id: selectedTreatment.id,

          treatmentPlanId:
            selectedTreatment.treatmentPlanId,
        }).unwrap();

        setSelectedTreatment(null);
      } catch (err) {
        setMessage(
          getApiErrorMessage(
            err,
            "Failed to delete treatment.",
          ),
        );
      }
    };

  if (isLoading) {
    return (
      <div className="p-6">
        Loading treatments...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {getApiErrorMessage(
            error,
            "Failed to load treatments.",
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">
            Treatments
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage patient treatments.
          </p>
        </div>

        <Link
          to="/treatments/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + New Treatment
        </Link>
      </div>

      {message && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {message}
        </div>
      )}

      <TreatmentTable
        treatments={treatments}
        onDelete={setSelectedTreatment}
      />

      <DeleteTreatmentModal
        treatment={selectedTreatment}
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() =>
          setSelectedTreatment(null)
        }
      />
    </div>
  );
}