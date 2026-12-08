import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import patientApi from "../../features/patients/patientApi";

import PatientTable from "../../features/patients/PatientTable";

import type { Patient } from "../../features/patients/patientTypes";

const PatientsPage = () => {
  const navigate = useNavigate();

  const [patients, setPatients] =
    useState<Patient[]>([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [actionLoading, setActionLoading] =
    useState<number | null>(null);

  /**
   * Load patients.
   */
  const loadPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await patientApi.getAll();

      setPatients(data);
    } catch (error) {
      console.error(
        "Failed to load patients:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load patients.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  /**
   * Search and filter.
   */
  const filteredPatients = useMemo(() => {
    const search =
      searchTerm.trim().toLowerCase();

    return patients.filter((patient) => {
      const patientNumber =
        patient.patientNumber
          ?.toLowerCase() ?? "";

      const firstName =
        patient.user?.firstName
          ?.toLowerCase() ?? "";

      const lastName =
        patient.user?.lastName
          ?.toLowerCase() ?? "";

      const fullName =
        `${firstName} ${lastName}`.trim();

      const matchesSearch =
        !search ||
        patientNumber.includes(search) ||
        firstName.includes(search) ||
        lastName.includes(search) ||
        fullName.includes(search);

      const active =
        patient.isActive !== false;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" &&
          active) ||
        (statusFilter === "INACTIVE" &&
          !active);

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    patients,
    searchTerm,
    statusFilter,
  ]);

  /**
   * Statistics.
   */
  const totalPatients =
    patients.length;

  const activePatients =
    patients.filter(
      (patient) =>
        patient.isActive !== false,
    ).length;

  const inactivePatients =
    patients.filter(
      (patient) =>
        patient.isActive === false,
    ).length;

  /**
   * View patient.
   */
  const handleView = (
    patient: Patient,
  ) => {
    navigate(
      `/patients/${patient.id}`,
    );
  };

  /**
   * Edit patient.
   */
  const handleEdit = (
    patient: Patient,
  ) => {
    navigate(
      `/patients/${patient.id}/edit`,
    );
  };

  /**
   * Deactivate patient.
   */
  const handleDelete = async (
    patient: Patient,
  ) => {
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
      setActionLoading(patient.id);
      setError("");

      await patientApi.deactivate(
        patient.id,
      );

      setPatients((current) =>
        current.map((item) =>
          item.id === patient.id
            ? {
                ...item,
                isActive: false,
                user: item.user
                  ? {
                      ...item.user,
                      isActive: false,
                    }
                  : item.user,
              }
            : item,
        ),
      );
    } catch (error) {
      console.error(
        "Failed to deactivate patient:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to deactivate patient.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  /**
   * Activate patient.
   */
  const handleActivate = async (
    patient: Patient,
  ) => {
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
      setActionLoading(patient.id);
      setError("");

      await patientApi.activate(
        patient.id,
      );

      setPatients((current) =>
        current.map((item) =>
          item.id === patient.id
            ? {
                ...item,
                isActive: true,
                user: item.user
                  ? {
                      ...item.user,
                      isActive: true,
                    }
                  : item.user,
              }
            : item,
        ),
      );
    } catch (error) {
      console.error(
        "Failed to activate patient:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to activate patient.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Patients
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage dental clinic patients
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate("/patients/new")
            }
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <span className="mr-2 text-lg">
              +
            </span>

            Add Patient
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4">
            <div>
              <p className="font-medium text-red-800">
                Error
              </p>

              <p className="mt-1 text-sm text-red-700">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={loadPatients}
              className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-200"
            >
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Total Patients
            </p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {totalPatients}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Active Patients
            </p>

            <p className="mt-2 text-3xl font-bold text-green-600">
              {activePatients}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Inactive Patients
            </p>

            <p className="mt-2 text-3xl font-bold text-gray-500">
              {inactivePatients}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6 rounded-xl bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row">

            <div className="relative flex-1">
              <svg
                className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-4.35-4.35m2.35-5.65a8 8 0 11-16 0 8 8 0 0116 0z"
                />
              </svg>

              <input
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(
                    event.target.value,
                  )
                }
                placeholder="Search patient number, first name or last name..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as
                    | "ALL"
                    | "ACTIVE"
                    | "INACTIVE",
                )
              }
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 md:w-48"
            >
              <option value="ALL">
                All Status
              </option>

              <option value="ACTIVE">
                Active
              </option>

              <option value="INACTIVE">
                Inactive
              </option>
            </select>

            {(searchTerm ||
              statusFilter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("ALL");
                }}
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Clear
              </button>
            )}
          </div>

          <p className="mt-3 text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-700">
              {filteredPatients.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-700">
              {patients.length}
            </span>{" "}
            patients
          </p>
        </div>

        {/* Table */}
        <PatientTable
          patients={filteredPatients}
          loading={loading}
          actionLoading={actionLoading}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onActivate={handleActivate}
        />
      </div>
    </div>
  );
};

export default PatientsPage;

