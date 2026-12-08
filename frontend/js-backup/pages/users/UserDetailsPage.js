import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { userApi } from "../../features/users/userApi";
export default function UserDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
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
            }
            catch (err) {
                if (err instanceof Error) {
                    setError(err.message);
                }
                else {
                    setError("Failed to load user.");
                }
            }
            finally {
                setLoading(false);
            }
        };
        void loadUser();
    }, [id]);
    // --------------------------------------------------
    // LOADING
    // --------------------------------------------------
    if (loading) {
        return (_jsx("div", { className: "flex min-h-[400px] items-center justify-center", children: _jsxs("div", { className: "flex items-center gap-3 text-gray-600", children: [_jsx("span", { className: "h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" }), _jsx("span", { children: "Loading user..." })] }) }));
    }
    // --------------------------------------------------
    // ERROR
    // --------------------------------------------------
    if (error) {
        return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "User Details" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "View user account information." })] }), _jsxs("div", { role: "alert", className: "rounded-xl border border-red-200 bg-red-50 p-5 text-red-700", children: [_jsx("h2", { className: "font-semibold", children: "Unable to load user" }), _jsx("p", { className: "mt-1 text-sm", children: error })] }), _jsx("button", { type: "button", onClick: () => navigate("/users"), className: "inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700", children: "Back to Users" })] }));
    }
    // --------------------------------------------------
    // USER NOT FOUND
    // --------------------------------------------------
    if (!user) {
        return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "User Not Found" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "The requested user could not be found." })] }), _jsx("button", { type: "button", onClick: () => navigate("/users"), className: "inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700", children: "Back to Users" })] }));
    }
    // --------------------------------------------------
    // DISPLAY HELPERS
    // --------------------------------------------------
    const fullName = `${user.firstName} ${user.lastName}`;
    const formatDate = (value) => {
        if (!value) {
            return "Never";
        }
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return "—";
        }
        return date.toLocaleString();
    };
    const formatRole = (role) => {
        return role
            .replace(/_/g, " ")
            .toLowerCase()
            .replace(/\b\w/g, (letter) => letter.toUpperCase());
    };
    // --------------------------------------------------
    // PAGE
    // --------------------------------------------------
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsx("div", { className: "mb-2", children: _jsx(Link, { to: "/users", className: "text-sm font-medium text-blue-600 hover:text-blue-700", children: "\u2190 Back to Users" }) }), _jsx("h1", { className: "text-2xl font-bold text-gray-900", children: "User Details" }), _jsxs("p", { className: "mt-1 text-sm text-gray-500", children: ["View account information for ", fullName, "."] })] }), _jsxs("div", { className: "flex gap-3", children: [_jsx("button", { type: "button", onClick: () => navigate(`/users/${user.id}/edit`), className: "inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700", children: "Edit User" }), _jsx("button", { type: "button", onClick: () => navigate("/users"), className: "inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50", children: "Close" })] })] }), _jsxs("div", { className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsx("div", { className: "border-b border-gray-200 px-6 py-5", children: _jsxs("div", { className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700", children: [user.firstName.charAt(0).toUpperCase(), user.lastName.charAt(0).toUpperCase()] }), _jsxs("div", { children: [_jsx("h2", { className: "text-xl font-bold text-gray-900", children: fullName }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: user.email })] })] }), user.isActive ? (_jsxs("span", { className: "inline-flex w-fit items-center rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700", children: [_jsx("span", { className: "mr-2 h-2 w-2 rounded-full bg-green-500" }), "Active"] })) : (_jsxs("span", { className: "inline-flex w-fit items-center rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700", children: [_jsx("span", { className: "mr-2 h-2 w-2 rounded-full bg-red-500" }), "Inactive"] }))] }) }), _jsxs("div", { className: "px-6 py-6", children: [_jsx("h3", { className: "mb-5 text-lg font-semibold text-gray-900", children: "Account Information" }), _jsxs("div", { className: "grid grid-cols-1 gap-6 md:grid-cols-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "User ID" }), _jsxs("p", { className: "mt-1 text-sm font-medium text-gray-900", children: ["#", user.id] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "First Name" }), _jsx("p", { className: "mt-1 text-sm font-medium text-gray-900", children: user.firstName })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Last Name" }), _jsx("p", { className: "mt-1 text-sm font-medium text-gray-900", children: user.lastName })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Email Address" }), _jsx("p", { className: "mt-1 break-all text-sm font-medium text-gray-900", children: user.email })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Phone Number" }), _jsx("p", { className: "mt-1 text-sm font-medium text-gray-900", children: user.phone || "Not provided" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "System Role" }), _jsx("div", { className: "mt-1", children: _jsx("span", { className: "inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700", children: formatRole(user.role) }) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Account Status" }), _jsx("p", { className: `mt-1 text-sm font-semibold ${user.isActive
                                                    ? "text-green-600"
                                                    : "text-red-600"}`, children: user.isActive
                                                    ? "Active"
                                                    : "Inactive" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Last Login" }), _jsx("p", { className: "mt-1 text-sm font-medium text-gray-900", children: formatDate(user.lastLoginAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Created At" }), _jsx("p", { className: "mt-1 text-sm font-medium text-gray-900", children: formatDate(user.createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-wide text-gray-500", children: "Last Updated" }), _jsx("p", { className: "mt-1 text-sm font-medium text-gray-900", children: formatDate(user.updatedAt) })] })] })] })] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-white p-6 shadow-sm", children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900", children: "Security" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Password information is protected and is not displayed." }), _jsx("div", { className: "mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4", children: _jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-gray-900", children: "Password" }), _jsx("p", { className: "mt-1 text-xs text-gray-500", children: "Password is securely stored on the server." })] }), _jsx("button", { type: "button", onClick: () => navigate(`/users/${user.id}/edit`), className: "rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100", children: "Change Password" })] }) })] }), _jsxs("div", { className: "flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end", children: [_jsx("button", { type: "button", onClick: () => navigate("/users"), className: "inline-flex h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50", children: "Back to Users" }), _jsx("button", { type: "button", onClick: () => navigate(`/users/${user.id}/edit`), className: "inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700", children: "Edit User" })] })] }));
}
