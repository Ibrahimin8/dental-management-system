import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { userApi } from "../../features/users/userApi";
import type { User } from "../../features/users/userTypes";

export default function UserDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      if (!id) {
        setError("User ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const userId = Number(id);

        if (!Number.isInteger(userId) || userId <= 0) {
          throw new Error("Invalid user ID.");
        }

        const data = await userApi.getById(userId);

        setUser(data);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to load user.");
        }
      } finally {
        setLoading(false);
      }
    };

    void loadUser();
  }, [id]);

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
          <span>Loading user...</span>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // ERROR
  // --------------------------------------------------

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            User Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View user account information.
          </p>
        </div>

        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
        >
          <h2 className="font-semibold">
            Unable to load user
          </h2>

          <p className="mt-1 text-sm">
            {error}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/users")}
          className="inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Back to Users
        </button>
      </div>
    );
  }

  // --------------------------------------------------
  // USER NOT FOUND
  // --------------------------------------------------

  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            User Not Found
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            The requested user could not be found.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/users")}
          className="inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Back to Users
        </button>
      </div>
    );
  }

  // --------------------------------------------------
  // DISPLAY HELPERS
  // --------------------------------------------------

  const fullName = `${user.firstName} ${user.lastName}`;

  const formatDate = (
    value?: string | null
  ) => {
    if (!value) {
      return "Never";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleString();
  };

  const formatRole = (role: string) => {
    return role
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  };

  // --------------------------------------------------
  // PAGE
  // --------------------------------------------------

  return (
    <div className="space-y-6">
      {/* ==================================================
          HEADER
          ================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2">
            <Link
              to="/users"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              ← Back to Users
            </Link>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            User Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View account information for {fullName}.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() =>
              navigate(`/users/${user.id}/edit`)
            }
            className="inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Edit User
          </button>

          <button
            type="button"
            onClick={() => navigate("/users")}
            className="inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>

      {/* ==================================================
          PROFILE CARD
          ================================================== */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {/* Avatar */}

              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
                {user.firstName.charAt(0).toUpperCase()}
                {user.lastName.charAt(0).toUpperCase()}
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {fullName}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {user.email}
                </p>
              </div>
            </div>

            {/* Status */}

            {user.isActive ? (
              <span className="inline-flex w-fit items-center rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                <span className="mr-2 h-2 w-2 rounded-full bg-green-500" />
                Active
              </span>
            ) : (
              <span className="inline-flex w-fit items-center rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
                <span className="mr-2 h-2 w-2 rounded-full bg-red-500" />
                Inactive
              </span>
            )}
          </div>
        </div>

        {/* ==================================================
            ACCOUNT INFORMATION
            ================================================== */}

        <div className="px-6 py-6">
          <h3 className="mb-5 text-lg font-semibold text-gray-900">
            Account Information
          </h3>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* User ID */}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                User ID
              </p>

              <p className="mt-1 text-sm font-medium text-gray-900">
                #{user.id}
              </p>
            </div>

            {/* First Name */}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                First Name
              </p>

              <p className="mt-1 text-sm font-medium text-gray-900">
                {user.firstName}
              </p>
            </div>

            {/* Last Name */}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Last Name
              </p>

              <p className="mt-1 text-sm font-medium text-gray-900">
                {user.lastName}
              </p>
            </div>

            {/* Email */}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Email Address
              </p>

              <p className="mt-1 break-all text-sm font-medium text-gray-900">
                {user.email}
              </p>
            </div>

            {/* Phone */}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Phone Number
              </p>

              <p className="mt-1 text-sm font-medium text-gray-900">
                {user.phone || "Not provided"}
              </p>
            </div>

            {/* Role */}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                System Role
              </p>

              <div className="mt-1">
                <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                  {formatRole(user.role)}
                </span>
              </div>
            </div>

            {/* Status */}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Account Status
              </p>

              <p
                className={`mt-1 text-sm font-semibold ${
                  user.isActive
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {user.isActive
                  ? "Active"
                  : "Inactive"}
              </p>
            </div>

            {/* Last Login */}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Last Login
              </p>

              <p className="mt-1 text-sm font-medium text-gray-900">
                {formatDate(user.lastLoginAt)}
              </p>
            </div>

            {/* Created */}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Created At
              </p>

              <p className="mt-1 text-sm font-medium text-gray-900">
                {formatDate(user.createdAt)}
              </p>
            </div>

            {/* Updated */}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Last Updated
              </p>

              <p className="mt-1 text-sm font-medium text-gray-900">
                {formatDate(user.updatedAt)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================
          SECURITY INFORMATION
          ================================================== */}

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900">
          Security
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Password information is protected and is not
          displayed.
        </p>

        <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-900">
                Password
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Password is securely stored on the server.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(`/users/${user.id}/edit`)
              }
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
            >
              Change Password
            </button>
          </div>
        </div>
      </div>

      {/* ==================================================
          BOTTOM ACTIONS
          ================================================== */}

      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => navigate("/users")}
          className="inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
        >
          Back to Users
        </button>

        <button
          type="button"
          onClick={() =>
            navigate(`/users/${user.id}/edit`)
          }
          className="inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Edit User
        </button>
      </div>
    </div>
  );
}