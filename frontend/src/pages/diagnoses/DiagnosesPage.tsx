import { useState } from "react";

import { Link } from "react-router-dom";

import {
  useGetDiagnosesQuery,
  useDeleteDiagnosisMutation,
} from "../../features/diagnoses/diagnosisApi";

import type {
  Diagnosis,
} from "../../features/diagnoses/diagnosisTypes";

import DiagnosisTable from "../../features/diagnoses/DiagnosisTable";

import DeleteDiagnosisModal from "../../features/diagnoses/DeleteDiagnosisModal";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function DiagnosesPage() {
  const {
    data: diagnoses = [],
    isLoading,
    isError,
    error,
  } = useGetDiagnosesQuery();

  const [
    deleteDiagnosis,
    {
      isLoading: isDeleting,
    },
  ] =
    useDeleteDiagnosisMutation();

  const [
    selectedDiagnosis,
    setSelectedDiagnosis,
  ] =
    useState<Diagnosis | null>(
      null,
    );

  const [message, setMessage] =
    useState("");

  const handleDelete =
    async () => {
      if (!selectedDiagnosis) {
        return;
      }

      try {
        setMessage("");

        await deleteDiagnosis({
          id: selectedDiagnosis.id,

          patientId:
            selectedDiagnosis.patientId,
        }).unwrap();

        setSelectedDiagnosis(null);
      } catch (err) {
        setMessage(
          getApiErrorMessage(
            err,
            "Failed to delete diagnosis.",
          ),
        );
      }
    };

  if (isLoading) {
    return (
      <div className="p-6">
        Loading diagnoses...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {getApiErrorMessage(
            error,
            "Failed to load diagnoses.",
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Diagnoses
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Clinical diagnoses recorded
            during patient visits.
          </p>
        </div>

        <Link
          to="/diagnoses/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + New Diagnosis
        </Link>
      </div>

      {message && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {message}
        </div>
      )}

      <DiagnosisTable
        diagnoses={diagnoses}
        onDelete={
          setSelectedDiagnosis
        }
      />

      <DeleteDiagnosisModal
        diagnosis={
          selectedDiagnosis
        }
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() =>
          setSelectedDiagnosis(null)
        }
      />
    </div>
  );
}