import { useNavigate } from "react-router-dom";

import PatientForm from "../../features/patients/PatientForm";

import type { Patient } from "../../features/patients/patientTypes";

const PatientCreatePage = () => {
  const navigate = useNavigate();

  const handleSuccess = (
    patient: Patient,
  ) => {
    navigate(
      `/patients/${patient.id}`,
      {
        replace: true,
      },
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() =>
              navigate("/patients")
            }
            className="mb-4 text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            ← Back to Patients
          </button>

          <h1 className="text-2xl font-bold text-gray-900">
            Add Patient
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Register a new dental clinic patient
          </p>
        </div>

        <PatientForm
          mode="create"
          onSuccess={handleSuccess}
          onCancel={() =>
            navigate("/patients")
          }
        />
      </div>
    </div>
  );
};

export default PatientCreatePage;

