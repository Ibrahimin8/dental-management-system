import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * ============================================================
 * FORMAT DATE
 * ============================================================
 */
function formatDate(value) {
    if (!value) {
        return "Never";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}
/*
 * ============================================================
 * ROLE LABEL
 * ============================================================
 */
function roleLabel(role) {
    return (role.charAt(0) +
        role.slice(1).toLowerCase());
}
/*
 * ============================================================
 * COMPONENT
 * ============================================================
 */
export default function UserTable({ users, onView, onEdit, onToggleStatus, busyUserId, }) {
    /*
     * ==========================================================
     * EMPTY
     * ==========================================================
     */
    if (!users.length) {
        return (_jsxs("div", { className: "rounded-lg border border-gray-200 bg-white px-6 py-12 text-center", children: [_jsx("p", { className: "font-medium text-gray-900", children: "No users found" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Try changing your search or create a new user." })] }));
    }
    /*
     * ==========================================================
     * TABLE
     * ==========================================================
     */
    return (_jsx("div", { className: "overflow-hidden rounded-lg border border-gray-200 bg-white", children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full min-w-[1000px] text-left text-sm", children: [_jsx("thead", { className: "border-b border-gray-200 bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-3 font-semibold text-gray-700", children: "User" }), _jsx("th", { className: "px-4 py-3 font-semibold text-gray-700", children: "Phone" }), _jsx("th", { className: "px-4 py-3 font-semibold text-gray-700", children: "Role" }), _jsx("th", { className: "px-4 py-3 font-semibold text-gray-700", children: "Status" }), _jsx("th", { className: "px-4 py-3 font-semibold text-gray-700", children: "Last Login" }), _jsx("th", { className: "px-4 py-3 font-semibold text-gray-700", children: "Created" }), _jsx("th", { className: "px-4 py-3 text-right font-semibold text-gray-700", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-gray-200", children: users.map((user) => {
                            const busy = busyUserId === user.id;
                            return (_jsxs("tr", { className: "transition hover:bg-gray-50", children: [_jsx("td", { className: "px-4 py-4", children: _jsxs("button", { type: "button", onClick: () => onView(user), className: "text-left focus:outline-none", children: [_jsxs("div", { className: "font-semibold text-gray-900 hover:text-blue-600 hover:underline", children: [user.firstName, " ", user.lastName] }), _jsx("div", { className: "mt-0.5 text-xs text-gray-500", children: user.email })] }) }), _jsx("td", { className: "px-4 py-4 text-gray-700", children: user.phone || "—" }), _jsx("td", { className: "px-4 py-4", children: _jsx("span", { className: "inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700", children: roleLabel(user.role) }) }), _jsx("td", { className: "px-4 py-4", children: _jsx("span", { className: `inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${user.isActive
                                                ? "bg-green-100 text-green-700"
                                                : "bg-gray-100 text-gray-600"}`, children: user.isActive
                                                ? "Active"
                                                : "Inactive" }) }), _jsx("td", { className: "px-4 py-4 text-gray-500", children: formatDate(user.lastLoginAt) }), _jsx("td", { className: "px-4 py-4 text-gray-500", children: formatDate(user.createdAt) }), _jsx("td", { className: "px-4 py-4", children: _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { type: "button", onClick: () => onView(user), className: "inline-flex h-8 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 transition hover:bg-gray-50 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500", children: "View" }), _jsx("button", { type: "button", onClick: () => onEdit(user), className: "inline-flex h-8 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 transition hover:bg-gray-50 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500", children: "Edit" }), _jsx("button", { type: "button", onClick: () => onToggleStatus(user), disabled: busy, className: `inline-flex h-8 min-w-[90px] items-center justify-center rounded-md px-3 text-xs font-medium transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${user.isActive
                                                        ? "border border-red-200 bg-white text-red-600 hover:bg-red-50 focus:ring-red-500"
                                                        : "border border-green-200 bg-white text-green-700 hover:bg-green-50 focus:ring-green-500"}`, children: busy ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "mr-2 h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" }), "Saving"] })) : user.isActive ? ("Deactivate") : ("Activate") })] }) })] }, user.id));
                        }) })] }) }) }));
}
