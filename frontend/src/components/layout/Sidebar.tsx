import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Stethoscope,
  Activity,
  FileText,
  ClipboardList,
  Receipt,
  BarChart3,
  Settings,
  LogOut,
  X,
  UserCheck,
  ScrollText,
  type LucideIcon,
} from "lucide-react";

import { logout } from "../../features/auth/authSlice";
import { baseApi } from "../../services/baseApi";
import { useAppDispatch } from "../../hooks/useAppDispatch";
import { useAppSelector } from "../../hooks/useAppSelector";

type NavigationItem = {
  label: string;
  path: string;
  icon: LucideIcon;
  allowedRoles?: string[];
};

type SidebarProps = {
  open?: boolean;
  onClose?: () => void;
};

const navigation: NavigationItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  {
    label: "Patients",
    path: "/patients",
    icon: Users,
    allowedRoles: ["ADMIN", "DENTIST", "NURSE", "RECEPTIONIST"],
  },
  {
    label: "Appointments",
    path: "/appointments",
    icon: CalendarDays,
    allowedRoles: ["ADMIN", "DENTIST", "NURSE", "RECEPTIONIST"],
  },
  {
    label: "Dental Records",
    path: "/dental-records",
    icon: Stethoscope,
    allowedRoles: ["ADMIN", "DENTIST", "NURSE"],
  },
  {
    label: "Diagnoses",
    path: "/diagnoses",
    icon: Activity,
    allowedRoles: ["ADMIN", "DENTIST", "NURSE"],
  },
  {
    label: "Treatment Plans",
    path: "/treatment-plans",
    icon: ClipboardList,
    allowedRoles: ["ADMIN", "DENTIST", "NURSE"],
  },
  {
    label: "Treatments",
    path: "/treatments",
    icon: FileText,
    allowedRoles: ["ADMIN", "DENTIST", "NURSE"],
  },
  {
    label: "Users",
    path: "/users",
    icon: UserCheck,
    allowedRoles: ["ADMIN"],
  },
  {
    label: "Audit Logs",
    path: "/administration/audit-logs",
    icon: ScrollText,
    allowedRoles: ["ADMIN"],
  },
  {
    label: "Billing",
    path: "/billing",
    icon: Receipt,
    allowedRoles: ["ADMIN", "RECEPTIONIST"],
  },
  {
    label: "Reports",
    path: "/reports",
    icon: BarChart3,
    allowedRoles: ["ADMIN", "DENTIST", "RECEPTIONIST"],
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
    allowedRoles: ["ADMIN"],
  },
];

export default function Sidebar({ open = true, onClose }: SidebarProps) {
  const dispatch = useAppDispatch();
  const role = useAppSelector((state) => state.auth.user?.role);

  const visibleNavigation = navigation.filter(
    (item) => !item.allowedRoles || (role != null && item.allowedRoles.includes(role)),
  );

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-20 items-center justify-between border-b px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl text-white">
              🦷
            </div>
            <div>
              <h1 className="font-bold text-slate-900">DentalCare</h1>
              <p className="text-xs text-slate-500">Management System</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label="Main navigation">
          {visibleNavigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
