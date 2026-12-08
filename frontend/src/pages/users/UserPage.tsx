import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import UserTable from "../../features/users/UserTable";

import { userApi } from "../../features/users/userApi";

import type {
  User,
  UserRole,
} from "../../features/users/userTypes";

const USER_ROLES: UserRole[] = [
  "ADMIN",
  "DENTIST",
  "NURSE",
  "RECEPTIONIST",
  "PATIENT",
];

type StatusFilter =
  | "ALL"
  | "ACTIVE"
  | "INACTIVE";

export default function UserPage() {

  const navigate = useNavigate();

  // =========================================================
  // STATE
  // =========================================================

  const [users, setUsers] =
    useState<User[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [roleFilter, setRoleFilter] =
    useState<"ALL" | UserRole>("ALL");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [busyUserId, setBusyUserId] =
    useState<number | null>(null);

  // =========================================================
  // LOAD USERS
  // =========================================================

  const loadUsers = async () => {
    try {

      setError("");

      const data =
        await userApi.getAll();

      setUsers(data);

    } catch (err) {

      if (
        err instanceof Error &&
        err.message
      ) {
        setError(err.message);
      } else {
        setError(
          "Failed to load users."
        );
      }

    } finally {

      setLoading(false);
      setRefreshing(false);

    }
  };

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    loadUsers();
  }, []);

  // =========================================================
  // REFRESH
  // =========================================================

  const handleRefresh = async () => {

    setRefreshing(true);

    await loadUsers();
  };

  // =========================================================
  // VIEW USER
  // =========================================================

  const handleView = (
    user: User
  ) => {

    navigate(
      `/users/${user.id}`
    );
  };

  // =========================================================
  // EDIT USER
  // =========================================================

  const handleEdit = (
    user: User
  ) => {

    navigate(
      `/users/${user.id}/edit`
    );
  };

  // =========================================================
  // ACTIVATE / DEACTIVATE
  // =========================================================

  const handleToggleStatus =
    async (user: User) => {

      const action =
        user.isActive
          ? "deactivate"
          : "activate";

      const confirmed =
        window.confirm(
          `Are you sure you want to ${action} ${user.firstName} ${user.lastName}?`
        );

      if (!confirmed) {
        return;
      }

      try {

        setError("");

        setBusyUserId(user.id);

        if (user.isActive) {

          await userApi.deactivate(
            user.id
          );

        } else {

          await userApi.activate(
            user.id
          );
        }

        /*
         * Reload users after changing
         * the status.
         */

        await loadUsers();

      } catch (err) {

        if (
          err instanceof Error &&
          err.message
        ) {
          setError(err.message);
        } else {
          setError(
            user.isActive
              ? "Failed to deactivate user."
              : "Failed to activate user."
          );
        }

      } finally {

        setBusyUserId(null);
      }
    };

  // =========================================================
  // FILTER USERS
  // =========================================================

  const filteredUsers =
    useMemo(() => {

      const normalizedSearch =
        search
          .trim()
          .toLowerCase();

      return users.filter(
        (user) => {

          const fullName =
            `${user.firstName} ${user.lastName}`
              .toLowerCase();

          const email =
            user.email
              ?.toLowerCase() ?? "";

          const phone =
            user.phone
              ?.toLowerCase() ?? "";

          const matchesSearch =
            normalizedSearch.length === 0 ||
            fullName.includes(
              normalizedSearch
            ) ||
            email.includes(
              normalizedSearch
            ) ||
            phone.includes(
              normalizedSearch
            );

          const matchesRole =
            roleFilter === "ALL" ||
            user.role === roleFilter;

          const matchesStatus =
            statusFilter === "ALL" ||
            (
              statusFilter === "ACTIVE" &&
              user.isActive
            ) ||
            (
              statusFilter === "INACTIVE" &&
              !user.isActive
            );

          return (
            matchesSearch &&
            matchesRole &&
            matchesStatus
          );
        }
      );

    }, [
      users,
      search,
      roleFilter,
      statusFilter,
    ]);

  // =========================================================
  // STATISTICS
  // =========================================================

  const totalUsers =
    users.length;

  const activeUsers =
    users.filter(
      (user) => user.isActive
    ).length;

  const inactiveUsers =
    users.filter(
      (user) => !user.isActive
    ).length;

  const adminUsers =
    users.filter(
      (user) =>
        user.role === "ADMIN"
    ).length;

  // =========================================================
  // CLEAR FILTERS
  // =========================================================

  const clearFilters = () => {

    setSearch("");

    setRoleFilter("ALL");

    setStatusFilter("ALL");
  };

  // =========================================================
  // RETRY
  // =========================================================

  const handleRetry = () => {

    setLoading(true);

    setError("");

    loadUsers();
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (
      <div className="space-y-6">

        <div>

          <h1 className="text-2xl font-bold">
            Users
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage system users, roles, and account status.
          </p>

        </div>

        <div className="flex min-h-[400px] items-center justify-center rounded-xl border bg-white">

          <div className="flex flex-col items-center gap-4">

            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

            <p className="text-sm text-gray-500">
              Loading users...
            </p>

          </div>

        </div>

      </div>
    );
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="space-y-6">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        <div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Users
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage system users, roles, and account status.
          </p>

        </div>

        <div className="flex flex-wrap gap-2">

          {/* REFRESH */}

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {refreshing ? (
              <>
                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
                Refreshing...
              </>
            ) : (
              <>
                <span className="mr-2">
                  ↻
                </span>
                Refresh
              </>
            )}

          </button>

          {/* CREATE */}

          <Link
            to="/users/create"
            className="inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white shadow hover:bg-blue-700"
          >
            <span className="mr-2 text-lg">
              +
            </span>

            Create User
          </Link>

        </div>

      </div>

      {/* =====================================================
          ERROR
      ====================================================== */}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

          <div className="flex items-start justify-between">

            <div>

              <p className="font-semibold">
                Unable to complete the request
              </p>

              <p className="mt-1">
                {error}
              </p>

            </div>

            <button
              type="button"
              onClick={() =>
                setError("")
              }
              className="text-lg"
            >
              ×
            </button>

          </div>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-3 rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium hover:bg-red-100"
          >
            Try Again
          </button>

        </div>
      )}

      {/* =====================================================
          STATISTICS
      ====================================================== */}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <div className="rounded-xl border bg-white p-5 shadow-sm">

          <p className="text-sm text-gray-500">
            Total Users
          </p>

          <p className="mt-2 text-3xl font-bold">
            {totalUsers}
          </p>

        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">

          <p className="text-sm text-gray-500">
            Active Users
          </p>

          <p className="mt-2 text-3xl font-bold">
            {activeUsers}
          </p>

        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">

          <p className="text-sm text-gray-500">
            Inactive Users
          </p>

          <p className="mt-2 text-3xl font-bold">
            {inactiveUsers}
          </p>

        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">

          <p className="text-sm text-gray-500">
            Administrators
          </p>

          <p className="mt-2 text-3xl font-bold">
            {adminUsers}
          </p>

        </div>

      </div>

      {/* =====================================================
          FILTERS
      ====================================================== */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">

        <div className="mb-4">

          <h2 className="font-semibold">
            Search & Filters
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Find users by name, email, phone, role, or status.
          </p>

        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_200px_200px_auto]">

          <div>

            <label
              htmlFor="user-search"
              className="mb-2 block text-sm font-medium"
            >
              Search Users
            </label>

            <input
              id="user-search"
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Search name, email or phone..."
              className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />

          </div>

          <div>

            <label
              htmlFor="role-filter"
              className="mb-2 block text-sm font-medium"
            >
              Role
            </label>

            <select
              id="role-filter"
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(
                  event.target.value as
                    | "ALL"
                    | UserRole
                )
              }
              className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
            >

              <option value="ALL">
                All Roles
              </option>

              {USER_ROLES.map(
                (role) => (
                  <option
                    key={role}
                    value={role}
                  >
                    {role}
                  </option>
                )
              )}

            </select>

          </div>

          <div>

            <label
              htmlFor="status-filter"
              className="mb-2 block text-sm font-medium"
            >
              Status
            </label>

            <select
              id="status-filter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as StatusFilter
                )
              }
              className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
            >

              <option value="ALL">
                All Statuses
              </option>

              <option value="ACTIVE">
                Active
              </option>

              <option value="INACTIVE">
                Inactive
              </option>

            </select>

          </div>

          <div className="flex items-end">

            <button
              type="button"
              onClick={clearFilters}
              className="h-10 rounded-md border border-gray-300 px-4 text-sm font-medium hover:bg-gray-50"
            >
              Clear Filters
            </button>

          </div>

        </div>

      </div>

      {/* =====================================================
          RESULTS
      ====================================================== */}

      <div className="flex items-center justify-between">

        <p className="text-sm text-gray-500">

          Showing{" "}

          <span className="font-semibold text-gray-900">
            {filteredUsers.length}
          </span>

          {" "}of{" "}

          <span className="font-semibold text-gray-900">
            {totalUsers}
          </span>

          {" "}users

        </p>

        {(search ||
          roleFilter !== "ALL" ||
          statusFilter !== "ALL") && (

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Reset filters
          </button>

        )}

      </div>

      {/* =====================================================
          USER TABLE
      ====================================================== */}

      <UserTable
        users={filteredUsers}
        onView={handleView}
        onEdit={handleEdit}
        onToggleStatus={
          handleToggleStatus
        }
        busyUserId={busyUserId}
      />

      {/* =====================================================
          NO RESULTS
      ====================================================== */}

      {users.length > 0 &&
        filteredUsers.length === 0 && (

          <div className="rounded-xl border bg-white p-10 text-center shadow-sm">

            <div className="text-3xl">
              🔍
            </div>

            <h3 className="mt-4 font-semibold">
              No users found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              No users match your current filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
            >
              Clear Filters
            </button>

          </div>

        )}

      {/* =====================================================
          ROLE INFORMATION
      ====================================================== */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">

        <div className="mb-4">

          <h2 className="font-semibold">
            User Roles
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Available roles in the dental management system.
          </p>

        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">

          {USER_ROLES.map(
            (role) => {

              const count =
                users.filter(
                  (user) =>
                    user.role === role
                ).length;

              return (
                <div
                  key={role}
                  className="rounded-lg border p-4"
                >

                  <div className="flex items-center justify-between">

                    <span className="text-sm font-medium">
                      {role}
                    </span>

                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs">
                      {count}
                    </span>

                  </div>

                </div>
              );
            }
          )}

        </div>

      </div>

    </div>
  );
}

