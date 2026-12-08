import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState, } from "react";
import { Link, useNavigate, } from "react-router-dom";
import UserTable from "../../features/users/UserTable";
import { userApi } from "../../features/users/userApi";
const USER_ROLES = [
    "ADMIN",
    "DENTIST",
    "NURSE",
    "RECEPTIONIST",
    "PATIENT",
];
export default function UserPage() {
    const navigate = useNavigate();
    // =========================================================
    // STATE
    // =========================================================
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [busyUserId, setBusyUserId] = useState(null);
    // =========================================================
    // LOAD USERS
    // =========================================================
    const loadUsers = async () => {
        try {
            setError("");
            const data = await userApi.getAll();
            setUsers(data);
        }
        catch (err) {
            if (err instanceof Error &&
                err.message) {
                setError(err.message);
            }
            else {
                setError("Failed to load users.");
            }
        }
        finally {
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
    const handleView = (user) => {
        navigate(`/users/${user.id}`);
    };
    // =========================================================
    // EDIT USER
    // =========================================================
    const handleEdit = (user) => {
        navigate(`/users/${user.id}/edit`);
    };
    // =========================================================
    // ACTIVATE / DEACTIVATE
    // =========================================================
    const handleToggleStatus = async (user) => {
        const action = user.isActive
            ? "deactivate"
            : "activate";
        const confirmed = window.confirm(`Are you sure you want to ${action} ${user.firstName} ${user.lastName}?`);
        if (!confirmed) {
            return;
        }
        try {
            setError("");
            setBusyUserId(user.id);
            if (user.isActive) {
                await userApi.deactivate(user.id);
            }
            else {
                await userApi.activate(user.id);
            }
            /*
             * Reload users after changing
             * the status.
             */
            await loadUsers();
        }
        catch (err) {
            if (err instanceof Error &&
                err.message) {
                setError(err.message);
            }
            else {
                setError(user.isActive
                    ? "Failed to deactivate user."
                    : "Failed to activate user.");
            }
        }
        finally {
            setBusyUserId(null);
        }
    };
    // =========================================================
    // FILTER USERS
    // =========================================================
    const filteredUsers = useMemo(() => {
        const normalizedSearch = search
            .trim()
            .toLowerCase();
        return users.filter((user) => {
            const fullName = `${user.firstName} ${user.lastName}`
                .toLowerCase();
            const email = user.email
                ?.toLowerCase() ?? "";
            const phone = user.phone
                ?.toLowerCase() ?? "";
            const matchesSearch = normalizedSearch.length === 0 ||
                fullName.includes(normalizedSearch) ||
                email.includes(normalizedSearch) ||
                phone.includes(normalizedSearch);
            const matchesRole = roleFilter === "ALL" ||
                user.role === roleFilter;
            const matchesStatus = statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" &&
                    user.isActive) ||
                (statusFilter === "INACTIVE" &&
                    !user.isActive);
            return (matchesSearch &&
                matchesRole &&
                matchesStatus);
        });
    }, [
        users,
        search,
        roleFilter,
        statusFilter,
    ]);
    // =========================================================
    // STATISTICS
    // =========================================================
    const totalUsers = users.length;
    const activeUsers = users.filter((user) => user.isActive).length;
    const inactiveUsers = users.filter((user) => !user.isActive).length;
    const adminUsers = users.filter((user) => user.role === "ADMIN").length;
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
        return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold", children: "Users" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Manage system users, roles, and account status." })] }), _jsx("div", { className: "flex min-h-[400px] items-center justify-center rounded-xl border bg-white", children: _jsxs("div", { className: "flex flex-col items-center gap-4", children: [_jsx("div", { className: "h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" }), _jsx("p", { className: "text-sm text-gray-500", children: "Loading users..." })] }) })] }));
    }
    // =========================================================
    // PAGE
    // =========================================================
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900", children: "Users" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Manage system users, roles, and account status." })] }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx("button", { type: "button", onClick: handleRefresh, disabled: refreshing, className: "inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50", children: refreshing ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "mr-2 h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" }), "Refreshing..."] })) : (_jsxs(_Fragment, { children: [_jsx("span", { className: "mr-2", children: "\u21BB" }), "Refresh"] })) }), _jsxs(Link, { to: "/users/create", className: "inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white shadow hover:bg-blue-700", children: [_jsx("span", { className: "mr-2 text-lg", children: "+" }), "Create User"] })] })] }), error && (_jsxs("div", { className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold", children: "Unable to complete the request" }), _jsx("p", { className: "mt-1", children: error })] }), _jsx("button", { type: "button", onClick: () => setError(""), className: "text-lg", children: "\u00D7" })] }), _jsx("button", { type: "button", onClick: handleRetry, className: "mt-3 rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium hover:bg-red-100", children: "Try Again" })] })), _jsxs("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4", children: [_jsxs("div", { className: "rounded-xl border bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Total Users" }), _jsx("p", { className: "mt-2 text-3xl font-bold", children: totalUsers })] }), _jsxs("div", { className: "rounded-xl border bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Active Users" }), _jsx("p", { className: "mt-2 text-3xl font-bold", children: activeUsers })] }), _jsxs("div", { className: "rounded-xl border bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Inactive Users" }), _jsx("p", { className: "mt-2 text-3xl font-bold", children: inactiveUsers })] }), _jsxs("div", { className: "rounded-xl border bg-white p-5 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500", children: "Administrators" }), _jsx("p", { className: "mt-2 text-3xl font-bold", children: adminUsers })] })] }), _jsxs("div", { className: "rounded-xl border bg-white p-5 shadow-sm", children: [_jsxs("div", { className: "mb-4", children: [_jsx("h2", { className: "font-semibold", children: "Search & Filters" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Find users by name, email, phone, role, or status." })] }), _jsxs("div", { className: "grid gap-4 lg:grid-cols-[1fr_200px_200px_auto]", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "user-search", className: "mb-2 block text-sm font-medium", children: "Search Users" }), _jsx("input", { id: "user-search", type: "search", value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Search name, email or phone...", className: "h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "role-filter", className: "mb-2 block text-sm font-medium", children: "Role" }), _jsxs("select", { id: "role-filter", value: roleFilter, onChange: (event) => setRoleFilter(event.target.value), className: "h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500", children: [_jsx("option", { value: "ALL", children: "All Roles" }), USER_ROLES.map((role) => (_jsx("option", { value: role, children: role }, role)))] })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "status-filter", className: "mb-2 block text-sm font-medium", children: "Status" }), _jsxs("select", { id: "status-filter", value: statusFilter, onChange: (event) => setStatusFilter(event.target.value), className: "h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500", children: [_jsx("option", { value: "ALL", children: "All Statuses" }), _jsx("option", { value: "ACTIVE", children: "Active" }), _jsx("option", { value: "INACTIVE", children: "Inactive" })] })] }), _jsx("div", { className: "flex items-end", children: _jsx("button", { type: "button", onClick: clearFilters, className: "h-10 rounded-md border border-gray-300 px-4 text-sm font-medium hover:bg-gray-50", children: "Clear Filters" }) })] })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("p", { className: "text-sm text-gray-500", children: ["Showing", " ", _jsx("span", { className: "font-semibold text-gray-900", children: filteredUsers.length }), " ", "of", " ", _jsx("span", { className: "font-semibold text-gray-900", children: totalUsers }), " ", "users"] }), (search ||
                        roleFilter !== "ALL" ||
                        statusFilter !== "ALL") && (_jsx("button", { type: "button", onClick: clearFilters, className: "text-sm font-medium text-blue-600 hover:underline", children: "Reset filters" }))] }), _jsx(UserTable, { users: filteredUsers, onView: handleView, onEdit: handleEdit, onToggleStatus: handleToggleStatus, busyUserId: busyUserId }), users.length > 0 &&
                filteredUsers.length === 0 && (_jsxs("div", { className: "rounded-xl border bg-white p-10 text-center shadow-sm", children: [_jsx("div", { className: "text-3xl", children: "\uD83D\uDD0D" }), _jsx("h3", { className: "mt-4 font-semibold", children: "No users found" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "No users match your current filters." }), _jsx("button", { type: "button", onClick: clearFilters, className: "mt-4 rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50", children: "Clear Filters" })] })), _jsxs("div", { className: "rounded-xl border bg-white p-5 shadow-sm", children: [_jsxs("div", { className: "mb-4", children: [_jsx("h2", { className: "font-semibold", children: "User Roles" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Available roles in the dental management system." })] }), _jsx("div", { className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-5", children: USER_ROLES.map((role) => {
                            const count = users.filter((user) => user.role === role).length;
                            return (_jsx("div", { className: "rounded-lg border p-4", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-sm font-medium", children: role }), _jsx("span", { className: "rounded-full bg-gray-100 px-2 py-0.5 text-xs", children: count })] }) }, role));
                        }) })] })] }));
}
