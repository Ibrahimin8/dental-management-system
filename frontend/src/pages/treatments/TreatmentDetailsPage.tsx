import {
  Link,
  useParams,
} from "react-router-dom";

import {
  useGetTreatmentQuery,
} from "../../features/treatments/treatmentApi";

import {
  getApiErrorMessage,
} from "../../utils/apiError";

export default function TreatmentDetailsPage() {
  const { id } = useParams();

  const treatmentId = Number(id);

  const {
    data: treatment,
    isLoading,
    isError,
    error,
  } = useGetTreatmentQuery(
    treatmentId,
    {
      skip:
        !Number.isInteger(
          treatmentId,
        ) ||
        treatmentId <= 0,
    },
  );

  if (isLoading) {
    return (
      <div className="p-6">
        Loading treatment...
      </div>
    );
  }

  if (isError || !treatment) {
    return (
      <div className="p-6">
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {getApiErrorMessage(
            error,
            "Treatment not found.",
          )}
        </div>
      </div>
    );
  }

  const dentist =
    treatment.dentist?.user
      ? `${treatment.dentist.user.firstName} ${treatment.dentist.user.lastName}`
      : `Dentist #${treatment.dentistId}`;

  return (
    <div className="space-y-6 p-6">
      <div>
        <Link
          to="/treatments"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Treatments
        </Link>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold">
              {treatment.name}
            </h1>

            <p className="text-gray-500">
              Treatment #{treatment.id}
            </p>
          </div>

          <Link
            to={`/treatments/${treatment.id}/edit`}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Edit Treatment
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">
            Treatment Information
          </h2>

          <dl className="mt-5 space-y-4">
            <div>
              <dt className="text-sm text-gray-500">
                Name
              </dt>

              <dd className="font-medium">
                {treatment.name}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">
                Dentist
              </dt>

              <dd className="font-medium">
                {dentist}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">
                Cost
              </dt>

              <dd className="text-xl font-bold">
                {Number(
                  treatment.cost,
                ).toFixed(2)}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">
                Status
              </dt>

              <dd>
                {treatment.status}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">
            Treatment Plan
          </h2>

          {treatment.treatmentPlan ? (
            <div className="mt-5">
              <Link
                to={`/treatment-plans/${treatment.treatmentPlan.id}`}
                className="font-medium text-blue-600 hover:underline"
              >
                {
                  treatment
                    .treatmentPlan
                    .name
                }
              </Link>

              <p className="mt-2 text-sm text-gray-500">
                Plan budget:{" "}
                {Number(
                  treatment
                    .treatmentPlan
                    .totalCost,
                ).toFixed(2)}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Status:{" "}
                {
                  treatment
                    .treatmentPlan
                    .status
                }
              </p>
            </div>
          ) : (
            <p className="mt-5 text-gray-500">
              This treatment is not
              attached to a treatment plan.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">
          Description
        </h2>

        <p className="mt-3 text-gray-600">
          {treatment.description ||
            "No description provided."}
        </p>
      </div>
    </div>
  );
}