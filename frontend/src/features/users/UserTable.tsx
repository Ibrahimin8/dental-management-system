import type { User } from "./userTypes";

interface UserTableProps {
  users: User[];

  onView: (user: User) => void;

  onEdit: (user: User) => void;

  onToggleStatus: (user: User) => void;

  busyUserId?: number | null;
}

/*
 * ============================================================
 * FORMAT DATE
 * ============================================================
 */

function formatDate(
  value?: string | null
): string {
  if (!value) {
    return "Never";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat(
    undefined,
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  ).format(date);
}

/*
 * ============================================================
 * ROLE LABEL
 * ============================================================
 */

function roleLabel(
  role: User["role"]
): string {
  return (
    role.charAt(0) +
    role.slice(1).toLowerCase()
  );
}

/*
 * ============================================================
 * COMPONENT
 * ============================================================
 */

export default function UserTable({
  users,
  onView,
  onEdit,
  onToggleStatus,
  busyUserId,
}: UserTableProps) {

  /*
   * ==========================================================
   * EMPTY
   * ==========================================================
   */

  if (!users.length) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white px-6 py-12 text-center">

        <p className="font-medium text-gray-900">
          No users found
        </p>

        <p className="mt-1 text-sm text-gray-500">
          Try changing your search or create a new user.
        </p>

      </div>
    );
  }

  /*
   * ==========================================================
   * TABLE
   * ==========================================================
   */

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">

      <div className="overflow-x-auto">

        <table className="w-full min-w-[1000px] text-left text-sm">

          {/* ==================================================
              HEADER
          ================================================== */}

          <thead className="border-b border-gray-200 bg-gray-50">

            <tr>

              <th className="px-4 py-3 font-semibold text-gray-700">
                User
              </th>

              <th className="px-4 py-3 font-semibold text-gray-700">
                Phone
              </th>

              <th className="px-4 py-3 font-semibold text-gray-700">
                Role
              </th>

              <th className="px-4 py-3 font-semibold text-gray-700">
                Status
              </th>

              <th className="px-4 py-3 font-semibold text-gray-700">
                Last Login
              </th>

              <th className="px-4 py-3 font-semibold text-gray-700">
                Created
              </th>

              <th className="px-4 py-3 text-right font-semibold text-gray-700">
                Actions
              </th>

            </tr>

          </thead>

          {/* ==================================================
              BODY
          ================================================== */}

          <tbody className="divide-y divide-gray-200">

            {users.map((user) => {

              const busy =
                busyUserId === user.id;

              return (
                <tr
                  key={user.id}
                  className="transition hover:bg-gray-50"
                >

                  {/* =================================================
                      USER
                  ================================================= */}

                  <td className="px-4 py-4">

                    <button
                      type="button"
                      onClick={() => onView(user)}
                      className="text-left focus:outline-none"
                    >

                      <div className="font-semibold text-gray-900 hover:text-blue-600 hover:underline">
                        {user.firstName}{" "}
                        {user.lastName}
                      </div>

                      <div className="mt-0.5 text-xs text-gray-500">
                        {user.email}
                      </div>

                    </button>

                  </td>

                  {/* =================================================
                      PHONE
                  ================================================= */}

                  <td className="px-4 py-4 text-gray-700">
                    {user.phone || "—"}
                  </td>

                  {/* =================================================
                      ROLE
                  ================================================= */}

                  <td className="px-4 py-4">

                    <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                      {roleLabel(user.role)}
                    </span>

                  </td>

                  {/* =================================================
                      STATUS
                  ================================================= */}

                  <td className="px-4 py-4">

                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        user.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {user.isActive
                        ? "Active"
                        : "Inactive"}
                    </span>

                  </td>

                  {/* =================================================
                      LAST LOGIN
                  ================================================= */}

                  <td className="px-4 py-4 text-gray-500">
                    {formatDate(
                      user.lastLoginAt
                    )}
                  </td>

                  {/* =================================================
                      CREATED
                  ================================================= */}

                  <td className="px-4 py-4 text-gray-500">
                    {formatDate(
                      user.createdAt
                    )}
                  </td>

                  {/* =================================================
                      ACTIONS
                  ================================================= */}

                  <td className="px-4 py-4">

                    <div className="flex justify-end gap-2">

                      {/* VIEW */}

                      <button
                        type="button"
                        onClick={() =>
                          onView(user)
                        }
                        className="inline-flex h-8 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 transition hover:bg-gray-50 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        View
                      </button>

                      {/* EDIT */}

                      <button
                        type="button"
                        onClick={() =>
                          onEdit(user)
                        }
                        className="inline-flex h-8 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 transition hover:bg-gray-50 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        Edit
                      </button>

                      {/* ACTIVATE / DEACTIVATE */}

                      <button
                        type="button"
                        onClick={() =>
                          onToggleStatus(user)
                        }
                        disabled={busy}
                        className={`inline-flex h-8 min-w-[90px] items-center justify-center rounded-md px-3 text-xs font-medium transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                          user.isActive
                            ? "border border-red-200 bg-white text-red-600 hover:bg-red-50 focus:ring-red-500"
                            : "border border-green-200 bg-white text-green-700 hover:bg-green-50 focus:ring-green-500"
                        }`}
                      >

                        {busy ? (
                          <>
                            <span className="mr-2 h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            Saving
                          </>
                        ) : user.isActive ? (
                          "Deactivate"
                        ) : (
                          "Activate"
                        )}

                      </button>

                    </div>

                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>

      </div>

    </div>
  );
}

