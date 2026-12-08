import { Link } from "react-router-dom";

import {
  Users,
  CalendarDays,
  UserRound,
  Banknote,
} from "lucide-react";

import {
  useGetDashboardSummaryQuery,
} from "../../features/dashboard/dashboardApi";

import LoadingSpinner from "../../components/common/LoadingSpinner";

import ErrorMessage from "../../components/common/ErrorMessage";

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const {
    data,
    isLoading,
    isError,
    refetch,
  } =
    useGetDashboardSummaryQuery();

  if (isLoading) {
    return (
      <LoadingSpinner text="Loading dashboard..." />
    );
  }

  if (isError) {
    return (
      <ErrorMessage
        message="Unable to load dashboard data."
        onRetry={refetch}
      />
    );
  }

  const totalPatients =
    data?.totalPatients ?? "—";

  const appointments =
    data?.todayAppointments ??
    data?.totalAppointments ??
    "—";

  const dentists =
    data?.totalDentists ?? "—";

  const revenue =
    data?.totalRevenue !==
    undefined
      ? `${data.totalRevenue.toLocaleString()} ETB`
      : "—";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 lg:text-3xl">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Overview of your dental clinic
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Patients"
          value={totalPatients}
          icon={Users}
        />

        <StatCard
          title="Appointments"
          value={appointments}
          icon={CalendarDays}
        />

        <StatCard
          title="Dentists"
          value={dentists}
          icon={UserRound}
        />

        <StatCard
          title="Revenue"
          value={revenue}
          icon={Banknote}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold">
            Today's Clinic
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Appointment and patient activity will appear here as the reporting API exposes its response data.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold">
            Quick Actions
          </h2>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link
              to="/patients/new"
              className="rounded-xl bg-blue-50 p-4 text-sm font-medium text-blue-700 hover:bg-blue-100"
            >
              + Add Patient
            </Link>

            <Link
              to="/appointments"
              className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700 hover:bg-emerald-100"
            >
              + Appointment
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}