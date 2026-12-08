import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
import { Users, CalendarDays, UserRound, Banknote, } from "lucide-react";
import { useGetDashboardSummaryQuery, } from "../../features/dashboard/dashboardApi";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorMessage from "../../components/common/ErrorMessage";
function StatCard({ title, value, icon: Icon, }) {
    return (_jsx("div", { className: "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-slate-500", children: title }), _jsx("p", { className: "mt-2 text-3xl font-bold text-slate-900", children: value })] }), _jsx("div", { className: "rounded-xl bg-blue-50 p-3 text-blue-600", children: _jsx(Icon, { size: 23 }) })] }) }));
}
export default function DashboardPage() {
    const { data, isLoading, isError, refetch, } = useGetDashboardSummaryQuery();
    if (isLoading) {
        return (_jsx(LoadingSpinner, { text: "Loading dashboard..." }));
    }
    if (isError) {
        return (_jsx(ErrorMessage, { message: "Unable to load dashboard data.", onRetry: refetch }));
    }
    const totalPatients = data?.totalPatients ?? "—";
    const appointments = data?.todayAppointments ??
        data?.totalAppointments ??
        "—";
    const dentists = data?.totalDentists ?? "—";
    const revenue = data?.totalRevenue !==
        undefined
        ? `${data.totalRevenue.toLocaleString()} ETB`
        : "—";
    return (_jsxs("div", { className: "space-y-8", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-slate-900 lg:text-3xl", children: "Dashboard" }), _jsx("p", { className: "mt-1 text-sm text-slate-500", children: "Overview of your dental clinic" })] }), _jsxs("div", { className: "grid gap-5 sm:grid-cols-2 xl:grid-cols-4", children: [_jsx(StatCard, { title: "Total Patients", value: totalPatients, icon: Users }), _jsx(StatCard, { title: "Appointments", value: appointments, icon: CalendarDays }), _jsx(StatCard, { title: "Dentists", value: dentists, icon: UserRound }), _jsx(StatCard, { title: "Revenue", value: revenue, icon: Banknote })] }), _jsxs("div", { className: "grid gap-6 lg:grid-cols-2", children: [_jsxs("div", { className: "rounded-2xl border border-slate-200 bg-white p-6", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Today's Clinic" }), _jsx("p", { className: "mt-2 text-sm text-slate-500", children: "Appointment and patient activity will appear here as the reporting API exposes its response data." })] }), _jsxs("div", { className: "rounded-2xl border border-slate-200 bg-white p-6", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Quick Actions" }), _jsxs("div", { className: "mt-5 grid grid-cols-2 gap-3", children: [_jsx(Link, { to: "/patients/new", className: "rounded-xl bg-blue-50 p-4 text-sm font-medium text-blue-700 hover:bg-blue-100", children: "+ Add Patient" }), _jsx(Link, { to: "/appointments", className: "rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700 hover:bg-emerald-100", children: "+ Appointment" })] })] })] })] }));
}
