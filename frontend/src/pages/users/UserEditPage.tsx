import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import UserForm from "../../features/users/UserForm";

import { userApi } from "../../features/users/userApi";

import type {
  UpdateUserPayload,
  User,
  UserMutationResponse,
} from "../../features/users/userTypes";

export default function UserEditPage() {

  const {
    id,
  } = useParams<{
    id: string;
  }>();

  const navigate = useNavigate();

  const [user, setUser] =
    useState<User | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  // =========================================================
  // LOAD USER
  // =========================================================

  useEffect(() => {

    const loadUser = async () => {

      if (!id) {
        setError(
          "User ID is missing."
        );

        setLoading(false);

        return;
      }

      const userId =
        Number(id);

      if (
        !Number.isInteger(userId) ||
        userId <= 0
      ) {
        setError(
          "Invalid user ID."
        );

        setLoading(false);

        return;
      }

      try {

        setLoading(true);

        setError("");

        const data =
          await userApi.getById(
            userId
          );

        setUser(data);

      } catch (err) {

        if (
          err instanceof Error &&
          err.message
        ) {
          setError(err.message);
        } else {
          setError(
            "Failed to load user."
          );
        }

      } finally {

        setLoading(false);
      }
    };

    loadUser();

  }, [id]);

  // =========================================================
  // UPDATE USER
  // =========================================================

  const handleSubmit = async (
    payload:
      UpdateUserPayload
  ) => {

    if (!id) {
      throw new Error(
        "User ID is missing."
      );
    }

    const userId =
      Number(id);

    try {

      setIsSubmitting(true);

      setError("");

      setSuccess("");

      const response:
        UserMutationResponse =
        await userApi.update(
          userId,
          payload
        );

      setSuccess(
        response.message ||
          "User updated successfully."
      );

      /*
       * Navigate back to user details.
       */

      window.setTimeout(
        () => {
          navigate(
            `/users/${userId}`
          );
        },
        800
      );

    } catch (err) {

      if (
        err instanceof Error &&
        err.message
      ) {
        setError(err.message);

        /*
         * Re-throw so UserForm can also
         * display the error.
         */
        throw err;
      }

      const message =
        "Failed to update user.";

      setError(message);

      throw new Error(message);

    } finally {

      setIsSubmitting(false);
    }
  };

  // =========================================================
  // LOADING USER
  // =========================================================

  if (loading) {

    return (
      <div className="flex min-h-[400px] items-center justify-center">

        <div className="flex flex-col items-center gap-4">

          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

          <p className="text-sm text-gray-500">
            Loading user...
          </p>

        </div>

      </div>
    );
  }

  // =========================================================
  // ERROR / USER NOT FOUND
  // =========================================================

  if (error && !user) {

    return (
      <div className="space-y-6">

        <Link
          to="/users"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Users
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6">

          <h1 className="text-lg font-semibold text-red-800">
            Unable to load user
          </h1>

          <p className="mt-2 text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={() =>
              navigate("/users")
            }
            className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Back to Users
          </button>

        </div>

      </div>
    );
  }

  if (!user) {
    return null;
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div>

        <Link
          to={`/users/${user.id}`}
          className="text-sm text-gray-500 hover:text-blue-600"
        >
          ← Back to User
        </Link>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          Edit User
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Update user information and system role.
        </p>

      </div>

      {/* SUCCESS */}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">

          <p className="font-semibold">
            User Updated Successfully
          </p>

          <p className="mt-1">
            {success}
          </p>

          <p className="mt-1 text-xs">
            Redirecting...
          </p>

        </div>
      )}

      {/* PAGE ERROR */}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

          <p className="font-semibold">
            Unable to Update User
          </p>

          <p className="mt-1">
            {error}
          </p>

        </div>
      )}

      {/* FORM */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        <div className="border-b border-gray-200 px-6 py-5">

          <h2 className="text-lg font-semibold">
            User Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Update the user's personal information, password, or role.
          </p>

        </div>

        <div className="p-6">

          <UserForm
            user={user}
            onSubmit={handleSubmit}
            onCancel={() =>
              navigate(
                `/users/${user.id}`
              )
            }
            loading={isSubmitting}
          />

        </div>

      </div>

    </div>
  );
}

