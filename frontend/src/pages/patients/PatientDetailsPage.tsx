import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import patientApi from "../../features/patients/patientApi";

import type { Patient } from "../../features/patients/patientTypes";

const PatientDetailsPage = () => {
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

  const [actionLoading, setActionLoading] =
    useState(false);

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
   * Deactivate.
   */
  const handleDeactivate = async () => {
    if (!patient) {
      return;
    }

    const name =
      `${patient.user?.firstName ?? ""} ${patient.user?.lastName ?? ""}`.trim() ||
      patient.patientNumber;

    const confirmed =
      window.confirm(
        `Are you sure you want to deactivate ${name}?`,
      );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(true);

      const response =
        await patientApi.deactivate(
          patient.id,
        );

      setPatient(response.patient);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to deactivate patient.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  /**
   * Activate.
   */
  const handleActivate = async () => {
    if (!patient) {
      return;
    }

    const name =
      `${patient.user?.firstName ?? ""} ${patient.user?.lastName ?? ""}`.trim() ||
      patient.patientNumber;

    const confirmed =
      window.confirm(
        `Are you sure you want to activate ${name}?`,
      );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(true);

      const response =
        await patientApi.activate(
          patient.id,
        );

      setPatient(response.patient);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to activate patient.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-xl bg-white p-8 shadow-sm">
            <div className="space-y-5">
              <div className="h-10 w-64 animate-pulse rounded bg-gray-200" />

              <div className="h-32 animate-pulse rounded bg-gray-100" />

              <div className="h-48 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <h2 className="font-semibold text-red-800">
              Patient not found
            </h2>

            <p className="mt-2 text-sm text-red-700">
              {error ||
                "The requested patient could not be found."}
            </p>

            <button
              type="button"
              onClick={() =>
                navigate("/patients")
              }
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Back to Patients
            </button>
          </div>
        </div>
      </div>
    );
  }

  /**
   * IMPORTANT:
   *
   * Names come from patient.user.
   */
  const firstName =
    patient.user?.firstName ?? "";

  const lastName =
    patient.user?.lastName ?? "";

  const email =
    patient.user?.email ?? "—";

  const phone =
    patient.user?.phone ?? "—";

  const fullName =
    `${firstName} ${lastName}`.trim() ||
    "Unnamed Patient";

  /**
   * Safe initials.
   *
   * This prevents:
   * "Cannot read properties of undefined
   * (reading 'charAt')"
   */
  const initials =
    `${firstName.charAt(0)}${lastName.charAt(0)}`
      .toUpperCase() || "?";

  const isActive =
    patient.isActive !== false;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <button
              type="button"
              onClick={() =>
                navigate("/patients")
              }
              className="mb-3 text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              ← Back to Patients
            </button>

            <h1 className="text-2xl font-bold text-gray-900">
              Patient Details
            </h1>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/patients/${patient.id}/edit`,
                )
              }
              className="rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-600"
            >
              Edit Patient
            </button>

            {isActive ? (
              <button
                type="button"
                disabled={actionLoading}
                onClick={
                  handleDeactivate
                }
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {actionLoading
                  ? "Processing..."
                  : "Deactivate"}
              </button>
            ) : (
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleActivate}
                className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
              >
                {actionLoading
                  ? "Processing..."
                  : "Activate"}
              </button>
            )}
          </div>
        </div>

        {/* Profile Header */}
        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700">
              {initials}
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-bold text-gray-900">
                  {fullName}
                </h2>

                {isActive ? (
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                    Active
                  </span>
                ) : (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                    Inactive
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm font-medium text-blue-600">
                {patient.patientNumber}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Patient ID: {patient.id}
              </p>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            Personal Information
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem
              label="Patient Number"
              value={patient.patientNumber}
            />

            <InfoItem
              label="First Name"
              value={firstName || "—"}
            />

            <InfoItem
              label="Last Name"
              value={lastName || "—"}
            />

            <InfoItem
              label="Email"
              value={email}
            />

            <InfoItem
              label="Phone"
              value={phone}
            />

            <InfoItem
              label="Gender"
              value={
                patient.gender ?? "—"
              }
            />

            <InfoItem
              label="Date of Birth"
              value={
                patient.dateOfBirth
                  ? new Date(
                      patient.dateOfBirth,
                    ).toLocaleDateString()
                  : "—"
              }
            />

            <InfoItem
              label="Blood Type"
              value={
                patient.bloodType ?? "—"
              }
            />

            <InfoItem
              label="Occupation"
              value={
                patient.occupation ?? "—"
              }
            />
          </div>
        </div>

        {/* Address */}
        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            Address
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <InfoItem
              label="Address"
              value={
                patient.address ?? "—"
              }
            />

            <InfoItem
              label="City"
              value={
                patient.city ?? "—"
              }
            />
          </div>
        </div>

        {/* Emergency */}
        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            Emergency Contact
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <InfoItem
              label="Contact Name"
              value={
                patient.emergencyContact ??
                "—"
              }
            />

            <InfoItem
              label="Contact Phone"
              value={
                patient.emergencyPhone ??
                "—"
              }
            />
          </div>
        </div>

        {/* Medical */}
        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            Medical Information
          </h2>

          <div className="space-y-5">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Allergies
              </p>

              <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">
                {patient.allergies ||
                  "No allergies recorded."}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">
                Notes
              </p>

              <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">
                {patient.notes ||
                  "No notes recorded."}
              </p>
            </div>
          </div>
        </div>

        {/* Clinical Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <SummaryCard
            label="Appointments"
            value={
              patient.appointments
                ?.length ?? 0
            }
          />

          <SummaryCard
            label="Dental Records"
            value={
              patient.dentalRecords
                ?.length ?? 0
            }
          />

          <SummaryCard
            label="Treatment Plans"
            value={
              patient.treatmentPlans
                ?.length ?? 0
            }
          />

          <SummaryCard
            label="Invoices"
            value={
              patient.invoices?.length ?? 0
            }
          />
        </div>
      </div>
    </div>
  );
};

interface InfoItemProps {
  label: string;
  value: string;
}

const InfoItem = ({
  label,
  value,
}: InfoItemProps) => {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-medium text-gray-800">
        {value}
      </p>
    </div>
  );
};

interface SummaryCardProps {
  label: string;
  value: number;
}

const SummaryCard = ({
  label,
  value,
}: SummaryCardProps) => {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
};

export default PatientDetailsPage;

