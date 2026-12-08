import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Bell, Check, CheckCheck, Clock, Trash2, } from "lucide-react";
import { Link } from "react-router-dom";
import { useDeleteNotificationMutation, useGetNotificationsQuery, useMarkAllAsReadMutation, useMarkAsReadMutation, } from "../../features/notifications/notificationApi";
function formatNotificationTime(createdAt) {
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) {
        return "";
    }
    return date.toLocaleString();
}
function getNotificationIcon(type) {
    switch (type) {
        case "APPOINTMENT_CREATED":
            return "📅";
        case "APPOINTMENT_UPDATED":
            return "✏️";
        case "APPOINTMENT_CANCELLED":
            return "❌";
        case "APPOINTMENT_CONFIRMED":
            return "✅";
        case "APPOINTMENT_CHECKED_IN":
            return "👤";
        case "APPOINTMENT_COMPLETED":
            return "🎉";
        case "APPOINTMENT_NO_SHOW":
            return "⚠️";
        case "APPOINTMENT_REMINDER":
            return "⏰";
        case "GENERAL":
        default:
            return "🔔";
    }
}
function getEntityPath(notification) {
    if (!notification.entityId ||
        !notification.entityType) {
        return null;
    }
    switch (notification.entityType) {
        case "Appointment":
            return `/appointments/${notification.entityId}`;
        case "Patient":
            return `/patients/${notification.entityId}`;
        case "DentalRecord":
            return `/dental-records/${notification.entityId}`;
        default:
            return null;
    }
}
export default function NotificationsPage() {
    const { data: notifications = [], isLoading, isError, refetch, } = useGetNotificationsQuery();
    const [markAsRead, { isLoading: markingAsRead, },] = useMarkAsReadMutation();
    const [markAllAsRead, { isLoading: markingAllAsRead, },] = useMarkAllAsReadMutation();
    const [deleteNotification, { isLoading: deleting, },] = useDeleteNotificationMutation();
    const unreadCount = notifications.filter((notification) => !notification.isRead).length;
    const handleMarkAsRead = async (id) => {
        try {
            await markAsRead(id).unwrap();
        }
        catch {
            /*
             * RTK Query handles the request error.
             */
        }
    };
    const handleMarkAllAsRead = async () => {
        try {
            await markAllAsRead().unwrap();
        }
        catch {
            /*
             * RTK Query handles the request error.
             */
        }
    };
    const handleDelete = async (id) => {
        try {
            await deleteNotification(id).unwrap();
        }
        catch {
            /*
             * RTK Query handles the request error.
             */
        }
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsxs("div", { className: "mb-2 flex items-center gap-2 text-sm", children: [_jsx(Link, { to: "/dashboard", className: "text-gray-500 transition hover:text-gray-900", children: "Dashboard" }), _jsx("span", { className: "text-gray-400", children: "/" }), _jsx("span", { className: "text-gray-700", children: "Notifications" })] }), _jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900", children: "Notifications" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "View and manage your system notifications." })] }), unreadCount > 0 && (_jsxs("button", { type: "button", onClick: handleMarkAllAsRead, disabled: markingAllAsRead, className: "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-blue-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50", children: [_jsx(CheckCheck, { className: "h-4 w-4" }), markingAllAsRead
                                ? "Marking..."
                                : "Mark All as Read"] }))] }), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [_jsx("div", { className: "rounded-xl border border-gray-200 bg-white p-5 shadow-sm", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-full bg-blue-50", children: _jsx(Bell, { className: "h-5 w-5 text-blue-600" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-500", children: "Total Notifications" }), _jsx("p", { className: "text-2xl font-bold text-gray-900", children: notifications.length })] })] }) }), _jsx("div", { className: "rounded-xl border border-gray-200 bg-white p-5 shadow-sm", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-full bg-red-50", children: _jsx(Clock, { className: "h-5 w-5 text-red-600" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-500", children: "Unread" }), _jsx("p", { className: "text-2xl font-bold text-gray-900", children: unreadCount })] })] }) })] }), _jsxs("div", { className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsxs("div", { className: "border-b border-gray-200 px-6 py-4", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-900", children: "All Notifications" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Your latest system notifications." })] }), isLoading && (_jsx("div", { className: "flex items-center justify-center px-6 py-16", children: _jsx("div", { className: "h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" }) })), isError && !isLoading && (_jsxs("div", { className: "px-6 py-12 text-center", children: [_jsx("div", { className: "mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50", children: _jsx(Bell, { className: "h-5 w-5 text-red-500" }) }), _jsx("h3", { className: "text-sm font-semibold text-gray-900", children: "Unable to load notifications" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Something went wrong while loading your notifications." }), _jsx("button", { type: "button", onClick: () => refetch(), className: "mt-4 inline-flex h-9 items-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700", children: "Try Again" })] })), !isLoading &&
                        !isError &&
                        notifications.length ===
                            0 && (_jsxs("div", { className: "flex flex-col items-center justify-center px-6 py-16 text-center", children: [_jsx("div", { className: "mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100", children: _jsx(Bell, { className: "h-6 w-6 text-gray-400" }) }), _jsx("h3", { className: "text-sm font-semibold text-gray-900", children: "No notifications" }), _jsx("p", { className: "mt-1 max-w-sm text-sm text-gray-500", children: "You don't have any notifications yet." })] })), !isLoading &&
                        !isError &&
                        notifications.length >
                            0 && (_jsx("div", { className: "divide-y divide-gray-100", children: notifications.map((notification) => {
                            const entityPath = getEntityPath(notification);
                            return (_jsxs("div", { className: `flex gap-4 px-6 py-5 transition ${notification.isRead
                                    ? "bg-white"
                                    : "bg-blue-50/40"}`, children: [_jsx("div", { className: `flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg ${notification.isRead
                                            ? "bg-gray-100"
                                            : "bg-blue-100"}`, children: getNotificationIcon(notification.type) }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("div", { className: "flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: `text-sm ${notification.isRead
                                                                    ? "font-medium text-gray-800"
                                                                    : "font-semibold text-gray-900"}`, children: notification.title }), _jsx("p", { className: "mt-1 text-sm leading-6 text-gray-600", children: notification.message })] }), !notification.isRead && (_jsx("span", { className: "inline-flex w-fit shrink-0 items-center rounded-full bg-blue-100 px-2 py-1 text-[11px] font-semibold text-blue-700", children: "Unread" }))] }), _jsxs("div", { className: "mt-3 flex items-center gap-1.5 text-xs text-gray-400", children: [_jsx(Clock, { className: "h-3.5 w-3.5" }), formatNotificationTime(notification.createdAt)] }), _jsxs("div", { className: "mt-4 flex flex-wrap items-center gap-2", children: [!notification.isRead && (_jsxs("button", { type: "button", onClick: () => handleMarkAsRead(notification.id), disabled: markingAsRead, className: "inline-flex h-8 items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50", children: [_jsx(Check, { className: "h-3.5 w-3.5" }), "Mark as read"] })), entityPath && (_jsx(Link, { to: entityPath, className: "inline-flex h-8 items-center rounded-md bg-blue-600 px-3 text-xs font-medium text-white transition hover:bg-blue-700", children: "View" })), _jsxs("button", { type: "button", onClick: () => handleDelete(notification.id), disabled: deleting, className: "inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50", children: [_jsx(Trash2, { className: "h-3.5 w-3.5" }), "Delete"] })] })] })] }, notification.id));
                        }) }))] })] }));
}
