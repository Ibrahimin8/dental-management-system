import { useEffect, useState } from "react";

import type {
  CreateUserPayload,
  UpdateUserPayload,
  User,
  UserRole,
} from "./userTypes";

import { USER_ROLES } from "./userTypes";

type UserFormProps = {
  loading?: boolean;
  onCancel: () => void;
} & (
  | {
      user?: null;
      onSubmit: (payload: CreateUserPayload) => Promise<void> | void;
    }
  | {
      user: User;
      onSubmit: (payload: UpdateUserPayload) => Promise<void> | void;
    }
);

interface FormState {
  firstName: string;

  lastName: string;

  email: string;

  password: string;

  phone: string;

  role: UserRole;
}

const EMPTY_FORM: FormState = {
  firstName: "",

  lastName: "",

  email: "",

  password: "",

  phone: "",

  role: "PATIENT",
};

export default function UserForm(props: UserFormProps) {
  const { user = null, loading = false, onCancel } = props;
  const [form, setForm] =
    useState<FormState>(EMPTY_FORM);

  const [error, setError] = useState("");

  /*
   * Determine whether we are editing
   * an existing user.
   */
  const editing = user !== null;

  /*
   * Dentist creation has special password behavior.
   *
   * When creating a dentist:
   *
   * - Password can be left empty.
   * - Backend generates temporary password.
   */
  const dentistCreate =
    !editing && form.role === "DENTIST";

  /*
   * ============================================================
   * LOAD USER / RESET FORM
   * ============================================================
   */

  useEffect(() => {
    if (user) {
      setForm({
        firstName:
          user.firstName ?? "",

        lastName:
          user.lastName ?? "",

        email:
          user.email ?? "",

        password: "",

        phone:
          user.phone ?? "",

        role: user.role,
      });
    } else {
      setForm(EMPTY_FORM);
    }

    setError("");
  }, [user]);

  /*
   * ============================================================
   * SET FIELD
   * ============================================================
   */

  const setField = <
    K extends keyof FormState
  >(
    field: K,
    value: FormState[K]
  ) => {
    setForm((current) => ({
      ...current,

      [field]: value,
    }));
  };

  /*
   * ============================================================
   * SUBMIT
   * ============================================================
   */

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");

    const firstName =
      form.firstName.trim();

    const lastName =
      form.lastName.trim();

    const email =
      form.email.trim();

    const password =
      form.password;

    const phone =
      form.phone.trim();

    /*
     * ========================================================
     * VALIDATION
     * ========================================================
     */

    /*
     * First name
     */
    if (!firstName) {
      setError(
        "First name is required."
      );

      return;
    }

    /*
     * Last name
     */
    if (!lastName) {
      setError(
        "Last name is required."
      );

      return;
    }

    /*
     * Email
     */
    if (!email) {
      setError(
        "Email is required."
      );

      return;
    }

    /*
     * Basic email validation.
     */
    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError(
        "Please enter a valid email address."
      );

      return;
    }

    /*
     * ========================================================
     * PASSWORD VALIDATION
     * ========================================================
     */

    /*
     * CREATE:
     *
     * Non-dentist users MUST provide a password.
     */
    if (
      !editing &&
      !dentistCreate &&
      password.length < 6
    ) {
      setError(
        "Password must contain at least 6 characters."
      );

      return;
    }

    /*
     * CREATE DENTIST:
     *
     * Password is optional.
     *
     * If the administrator enters one,
     * it must still contain at least 6 characters.
     */
    if (
      dentistCreate &&
      password.length > 0 &&
      password.length < 6
    ) {
      setError(
        "Password must contain at least 6 characters."
      );

      return;
    }

    /*
     * UPDATE:
     *
     * Password is optional.
     *
     * If provided, it must contain at least
     * 6 characters.
     */
    if (
      editing &&
      password.length > 0 &&
      password.length < 6
    ) {
      setError(
        "New password must contain at least 6 characters."
      );

      return;
    }

    /*
     * ========================================================
     * CREATE USER
     * ========================================================
     */

    if (props.user == null) {
      const payload: CreateUserPayload = {
        firstName,

        lastName,

        email,

        phone:
          phone || undefined,

        role: form.role,

        /*
         * Only send password when the admin
         * actually entered one.
         *
         * For a dentist with an empty password,
         * the backend will generate a temporary
         * password.
         */
        ...(password
          ? { password }
          : {}),
      };

      try {
        await props.onSubmit(payload);
      } catch (err) {
        if (
          err instanceof Error &&
          err.message
        ) {
          setError(err.message);
        } else {
          setError(
            "Failed to create user."
          );
        }
      }

      return;
    }

    /*
     * ========================================================
     * UPDATE USER
     * ========================================================
     */

    const payload: UpdateUserPayload = {
      firstName,

      lastName,

      email,

      phone:
        phone || undefined,

      role: form.role,
    };

    /*
     * Only send password when the administrator
     * entered a new password.
     */
    if (password.length > 0) {
      payload.password = password;
    }

    try {
      await props.onSubmit(payload);
    } catch (err) {
      if (
        err instanceof Error &&
        err.message
      ) {
        setError(err.message);
      } else {
        setError(
          "Failed to update user."
        );
      }
    }
  };

  /*
   * ============================================================
   * UI
   * ============================================================
   */

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      noValidate
    >
      {/* =====================================================
          ERROR MESSAGE
          ===================================================== */}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <p className="font-semibold">
            {editing
              ? "Unable to update user"
              : "Unable to create user"}
          </p>

          <p className="mt-1">
            {error}
          </p>
        </div>
      )}

      {/* =====================================================
          FIRST NAME / LAST NAME
          ===================================================== */}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* First Name */}

        <div>
          <label
            htmlFor="firstName"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            First Name

            <span className="ml-1 text-red-500">
              *
            </span>
          </label>

          <input
            id="firstName"
            name="firstName"
            type="text"
            value={form.firstName}
            onChange={(event) =>
              setField(
                "firstName",
                event.target.value
              )
            }
            placeholder="Enter first name"
            autoComplete="given-name"
            disabled={loading}
            required
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
          />
        </div>

        {/* Last Name */}

        <div>
          <label
            htmlFor="lastName"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Last Name

            <span className="ml-1 text-red-500">
              *
            </span>
          </label>

          <input
            id="lastName"
            name="lastName"
            type="text"
            value={form.lastName}
            onChange={(event) =>
              setField(
                "lastName",
                event.target.value
              )
            }
            placeholder="Enter last name"
            autoComplete="family-name"
            disabled={loading}
            required
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
          />
        </div>
      </div>

      {/* =====================================================
          EMAIL
          ===================================================== */}

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Email Address

          <span className="ml-1 text-red-500">
            *
          </span>
        </label>

        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={(event) =>
            setField(
              "email",
              event.target.value
            )
          }
          placeholder="user@example.com"
          autoComplete="email"
          disabled={loading}
          required
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
        />

        <p className="mt-1.5 text-xs text-gray-500">
          This email address will be used to log
          in to the dental management system.
        </p>
      </div>

      {/* =====================================================
          PASSWORD
          ===================================================== */}

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          {editing
            ? "New Password"
            : dentistCreate
              ? "Password (Optional)"
              : "Password"}

          {!editing &&
            !dentistCreate && (
              <span className="ml-1 text-red-500">
                *
              </span>
            )}
        </label>

        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={(event) =>
            setField(
              "password",
              event.target.value
            )
          }
          placeholder={
            editing
              ? "Leave blank to keep current password"
              : dentistCreate
                ? "Leave blank to generate automatically"
                : "Enter password"
          }
          autoComplete="new-password"
          minLength={6}
          required={
            !editing &&
            !dentistCreate
          }
          disabled={loading}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
        />

        <p className="mt-1.5 text-xs text-gray-500">
          {editing
            ? "Leave blank to keep the current password."
            : dentistCreate
              ? "Leave blank and the system will generate a secure temporary password for the dentist."
              : "Password must contain at least 6 characters."}
        </p>
      </div>

      {/* =====================================================
          PHONE
          ===================================================== */}

      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Phone Number
        </label>

        <input
          id="phone"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={(event) =>
            setField(
              "phone",
              event.target.value
            )
          }
          placeholder="+251 9XX XXX XXX"
          autoComplete="tel"
          disabled={loading}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
        />
      </div>

      {/* =====================================================
          ROLE
          ===================================================== */}

      <div>
        <label
          htmlFor="role"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          System Role

          <span className="ml-1 text-red-500">
            *
          </span>
        </label>

        <select
          id="role"
          name="role"
          value={form.role}
          onChange={(event) =>
            setField(
              "role",
              event.target.value as UserRole
            )
          }
          disabled={loading}
          required
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
        >
          {USER_ROLES.map((role) => (
            <option
              key={role}
              value={role}
            >
              {role}
            </option>
          ))}
        </select>

        <p className="mt-1.5 text-xs text-gray-500">
          Select the user's system role.
        </p>
      </div>

      {/* =====================================================
          FORM BUTTONS
          ===================================================== */}

      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
        {/* Cancel */}

        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        {/* Submit */}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 min-w-[140px] items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />

              {editing
                ? "Updating..."
                : "Creating..."}
            </>
          ) : editing ? (
            "Update User"
          ) : (
            "Create User"
          )}
        </button>
      </div>
    </form>
  );
}