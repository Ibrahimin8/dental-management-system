import {
  Link,
  useParams,
} from "react-router-dom";

import {
  useGetDiagnosisQuery,
} from "../../features/diagnoses/diagnosisApi";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function DiagnosisDetailsPage() {
  const { id } = useParams();

  const diagnosisId = Number(id);

  const {
    data: diagnosis,
    isLoading,
    isError,
    error,
  } = useGetDiagnosisQuery(
    diagnosisId,
    {
      skip:
        !Number.isInteger(
          diagnosisId,
        ) ||
        diagnosisId <= 0,
    },
  );

  if (isLoading) {
    return (
      <div className="p-6">
        Loading diagnosis...
      </div>
    );
  }

  if (isError || !diagnosis) {
    return (
      <div className="p-6">
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {getApiErrorMessage(
            error,
            "Diagnosis not found.",
          )}
        </div>
      </div>
    );
  }

  const patientName =
    diagnosis.patient?.user
      ? `${diagnosis.patient.user.firstName} ${diagnosis.patient.user.lastName}`
      : `Patient #${diagnosis.patientId}`;

  const dentistName =
    diagnosis.dentist?.user
      ? `${diagnosis.dentist.user.firstName} ${diagnosis.dentist.user.lastName}`
      : `Dentist #${diagnosis.dentistId}`;

  const appointmentDate =
    diagnosis.appointment?.date
      ? new Date(
          diagnosis.appointment.date,
        ).toLocaleString()
      : `#${diagnosis.appointmentId}`;

  return (
    <div className="space-y-6 p-6">
      <div>
        <Link
          to="/diagnoses"
          className="text-sm text-blue-600 hover:underline"
        >
          â† Diagnoses
        </Link>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold">
              {diagnosis.code}
            </h1>

            <p className="text-gray-500">
              Diagnosis #{diagnosis.id}
            </p>
          </div>

          <Link
            to={`/diagnoses/${diagnosis.id}/edit`}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Edit Diagnosis
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">
            Diagnosis Information
          </h2>

          <dl className="mt-5 space-y-4">
            <div>
              <dt className="text-sm text-gray-500">
                Code
              </dt>

              <dd className="font-medium">
                {diagnosis.code}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">
                Description
              </dt>

              <dd className="font-medium">
                {
                  diagnosis.description
                }
              </dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">
                Notes
              </dt>

              <dd>
                {diagnosis.notes ||
                  "No notes provided."}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">
            Visit Information
          </h2>

          <dl className="mt-5 space-y-4">
            <div>
              <dt className="text-sm text-gray-500">
                Patient
              </dt>

              <dd className="font-medium">
                {patientName}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">
                Dentist
              </dt>

              <dd className="font-medium">
                {dentistName}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">
                Appointment
              </dt>

              <dd className="font-medium">
                {appointmentDate}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">
                Dental Record
              </dt>

              <dd className="font-medium">
                {diagnosis.dentalRecordId ? (
                  <Link
                    to={`/dental-records/${diagnosis.dentalRecordId}`}
                    className="text-blue-600 hover:underline"
                  >
                    Record #
                    {
                      diagnosis.dentalRecordId
                    }
                  </Link>
                ) : (
                  <span className="text-gray-400">
                    None
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
