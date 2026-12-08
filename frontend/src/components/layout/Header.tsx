import {
  Menu,
} from "lucide-react";

import {
  useAppSelector,
} from "../../hooks/useAppSelector";

import NotificationBell from "../../features/notifications/NotificationBell";

interface Props {
  onMenuClick: () => void;
}

export default function Header({
  onMenuClick,
}: Props) {
  const user =
    useAppSelector(
      (state) =>
        state.auth.user,
    );

  const name =
    user?.firstName ||
    user?.name ||
    user?.email ||
    "User";

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-8">
      {/* ======================================================
          MOBILE MENU
          ====================================================== */}

      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
      >
        <Menu size={22} />
      </button>

      {/* ======================================================
          DESKTOP TITLE
          ====================================================== */}

      <div className="hidden lg:block">
        <h2 className="font-semibold text-slate-900">
          Dental Clinic
        </h2>

        <p className="text-xs text-slate-500">
          Management Dashboard
        </p>
      </div>

      {/* ======================================================
          RIGHT SIDE
          ====================================================== */}

      <div className="ml-auto flex items-center gap-4">
        {/* ==================================================
            NOTIFICATIONS
            ================================================== */}

        <NotificationBell />

        {/* ==================================================
            USER PROFILE
            ================================================== */}

        <div className="flex items-center gap-3">
          {/* User name and role */}

          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {name}
            </p>

            <p className="text-xs text-slate-500">
              {user?.role}
            </p>
          </div>

          {/* Avatar */}

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
            {name
              .charAt(0)
              .toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}

