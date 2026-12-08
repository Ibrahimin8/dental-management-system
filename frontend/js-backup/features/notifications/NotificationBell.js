import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { Bell, CheckCheck, ChevronRight, Clock, X, } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useGetUnreadCountQuery, useGetUnreadNotificationsQuery, useMarkAllAsReadMutation, useMarkAsReadMutation, } from "./notificationApi";
function formatNotificationTime(createdAt) {
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) {
        return "";
    }
    const now = new Date();
    const difference = now.getTime() - date.getTime();
    const seconds = Math.floor(difference / 1000);
    if (seconds < 60) {
        return "Just now";
    }
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
        return `${minutes}m ago`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
        return `${hours}h ago`;
    }
    const days = Math.floor(hours / 24);
    if (days < 7) {
        return `${days}d ago`;
    }
    return date.toLocaleDateString();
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
export default function NotificationBell() {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const { data: unreadCountData, isLoading: countLoading, } = useGetUnreadCountQuery(undefined, {
        pollingInterval: 30000,
        refetchOnFocus: true,
    });
    const { data: notifications = [], isLoading: notificationsLoading, refetch, } = useGetUnreadNotificationsQuery(undefined, {
        pollingInterval: 30000,
        refetchOnFocus: true,
    });
    const [markAsRead, { isLoading: markingAsRead, },] = useMarkAsReadMutation();
    const [markAllAsRead, { isLoading: markingAllAsRead, },] = useMarkAllAsReadMutation();
    const unreadCount = unreadCountData?.count ??
        notifications.length;
    const handleNotificationClick = async (notification) => {
        try {
            if (!notification.isRead) {
                await markAsRead(notification.id).unwrap();
            }
            if (notification.entityId &&
                notification.entityType ===
                    "Appointment") {
                navigate(`/appointments/${notification.entityId}`);
            }
            else if (notification.entityId &&
                notification.entityType ===
                    "Patient") {
                navigate(`/patients/${notification.entityId}`);
            }
            else if (notification.entityId &&
                notification.entityType ===
                    "DentalRecord") {
                navigate(`/dental-records/${notification.entityId}`);
            }
            else {
                navigate("/notifications");
            }
            setOpen(false);
        }
        catch {
            /*
             * Keep the dropdown open if marking
             * the notification as read fails.
             */
        }
    };
    const handleMarkAllAsRead = async () => {
        try {
            await markAllAsRead().unwrap();
            await refetch();
        }
        catch {
            /*
             * RTK Query keeps the error state.
             */
        }
    };
    return (_jsxs("div", { className: "relative", children: [_jsxs("button", { type: "button", onClick: () => setOpen((value) => !value), "aria-label": "Notifications", "aria-expanded": open, className: "relative inline-flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2", children: [_jsx(Bell, { className: "h-5 w-5" }), !countLoading &&
                        unreadCount > 0 && (_jsx("span", { className: "absolute right-0 top-0 flex min-h-[18px] min-w-[18px] -translate-y-1/4 translate-x-1/4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white", children: unreadCount > 99
                            ? "99+"
                            : unreadCount }))] }), open && (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", "aria-label": "Close notifications", onClick: () => setOpen(false), className: "fixed inset-0 z-40 cursor-default bg-transparent" }), _jsxs("div", { className: "absolute right-0 z-50 mt-3 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl", children: [_jsxs("div", { className: "flex items-center justify-between border-b border-gray-200 px-4 py-3", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-sm font-semibold text-gray-900", children: "Notifications" }), _jsx("p", { className: "mt-0.5 text-xs text-gray-500", children: unreadCount === 0
                                                    ? "You're all caught up."
                                                    : `${unreadCount} unread notification${unreadCount === 1
                                                        ? ""
                                                        : "s"}` })] }), _jsx("button", { type: "button", onClick: () => setOpen(false), "aria-label": "Close", className: "rounded-md p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700", children: _jsx(X, { className: "h-4 w-4" }) })] }), unreadCount > 0 && (_jsx("div", { className: "flex items-center justify-end border-b border-gray-100 px-4 py-2", children: _jsxs("button", { type: "button", onClick: handleMarkAllAsRead, disabled: markingAllAsRead, className: "inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 transition hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-50", children: [_jsx(CheckCheck, { className: "h-3.5 w-3.5" }), markingAllAsRead
                                            ? "Marking..."
                                            : "Mark all as read"] }) })), _jsx("div", { className: "max-h-[420px] overflow-y-auto", children: notificationsLoading ? (_jsx("div", { className: "flex items-center justify-center px-4 py-10", children: _jsx("div", { className: "h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" }) })) : notifications.length ===
                                    0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center px-6 py-10 text-center", children: [_jsx("div", { className: "mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100", children: _jsx(Bell, { className: "h-5 w-5 text-gray-400" }) }), _jsx("p", { className: "text-sm font-medium text-gray-900", children: "No new notifications" }), _jsx("p", { className: "mt-1 text-xs text-gray-500", children: "You don't have any unread notifications." })] })) : (_jsx("div", { children: notifications.map((notification) => (_jsxs("button", { type: "button", onClick: () => handleNotificationClick(notification), disabled: markingAsRead, className: "group flex w-full gap-3 border-b border-gray-100 px-4 py-3 text-left transition hover:bg-gray-50 disabled:cursor-not-allowed", children: [_jsx("div", { className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-base", children: getNotificationIcon(notification.type) }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("div", { className: "flex items-start justify-between gap-2", children: [_jsx("p", { className: "truncate text-sm font-semibold text-gray-900", children: notification.title }), _jsx(ChevronRight, { className: "mt-0.5 h-4 w-4 shrink-0 text-gray-300 transition group-hover:text-gray-500" })] }), _jsx("p", { className: "mt-1 line-clamp-2 text-xs leading-5 text-gray-600", children: notification.message }), _jsxs("div", { className: "mt-2 flex items-center gap-1 text-[11px] text-gray-400", children: [_jsx(Clock, { className: "h-3 w-3" }), formatNotificationTime(notification.createdAt)] })] })] }, notification.id))) })) }), _jsx("div", { className: "border-t border-gray-200 bg-gray-50", children: _jsxs("button", { type: "button", onClick: () => {
                                        setOpen(false);
                                        navigate("/notifications");
                                    }, className: "flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-blue-600 transition hover:bg-gray-100 hover:text-blue-800", children: ["View all notifications", _jsx(ChevronRight, { className: "h-4 w-4" })] }) })] })] }))] }));
}
