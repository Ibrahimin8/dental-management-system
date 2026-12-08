import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import patientApi from "../../features/patients/patientApi";

import PatientForm from "../../features/patients/PatientForm";

import type { Patient } from "../../features/patients/patientTypes";

const PatientEditPage = () => {
  const navigate = useNavigate();

  const { id } = useParams<{
    id: string;
  }>();

  const [patient, setPatient] =
    useState<Patient | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /**
   * Load patient.
   */
  useEffect(() => {
    const loadPatient = async () => {
      if (!id) {
        setError(
          "Patient ID is missing.",
        );

        setLoading(false);

        return;
      }

      try {
        setLoading(true);
        setError("");

        const data =
          await patientApi.getById(
            Number(id),
          );

        setPatient(data);
      } catch (error) {
        console.error(
          "Failed to load patient:",
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load patient.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadPatient();
  }, [id]);

  /**
   * After update.
   */
  const handleSuccess = (
    updatedPatient: Patient,
  ) => {
    setPatient(updatedPatient);

    navigate(
      `/patients/${updatedPatient.id}`,
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-xl bg-white p-8 shadow-sm">
            <div className="space-y-4">
              <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />

              <div className="h-12 animate-pulse rounded bg-gray-100" />

              <div className="h-12 animate-pulse rounded bg-gray-100" />

              <div className="h-12 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <h2 className="font-semibold text-red-800">
              Unable to load patient
            </h2>

            <p className="mt-2 text-sm text-red-700">
              {error ||
                "Patient was not found."}
            </p>

            <button
              type="button"
              onClick={() =>
                navigate("/patients")
              }
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Back to Patients
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() =>
              navigate(
                `/patients/${patient.id}`,
              )
            }
            className="mb-4 text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            ← Back to Patient
          </button>

          <h1 className="text-2xl font-bold text-gray-900">
            Edit Patient
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {patient.patientNumber} —{" "}
            {patient.user?.firstName ?? ""}{" "}
            {patient.user?.lastName ?? ""}
          </p>
        </div>

        <PatientForm
          mode="edit"
          patient={patient}
          onSuccess={handleSuccess}
          onCancel={() =>
            navigate(
              `/patients/${patient.id}`,
            )
          }
        />
      </div>
    </div>
  );
};

export default PatientEditPage;

