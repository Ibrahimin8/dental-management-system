import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useNavigate, } from "react-router-dom";
import { updateCurrentUser, } from "../../features/auth/authSlice";
import { userApi, } from "../../features/users/userApi";
import { useAppDispatch, } from "../../hooks/useAppDispatch";
export default function ChangePasswordPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [currentPassword, setCurrentPassword,] = useState("");
    const [newPassword, setNewPassword,] = useState("");
    const [confirmPassword, setConfirmPassword,] = useState("");
    const [isSubmitting, setIsSubmitting,] = useState(false);
    const [error, setError,] = useState("");
    const [success, setSuccess,] = useState("");
    /*
     * ============================================================
     * HANDLE PASSWORD CHANGE
     * ============================================================
     */
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");
        /*
         * ==========================================================
         * VALIDATION
         * ==========================================================
         */
        if (!currentPassword.trim()) {
            setError("Current password is required.");
            return;
        }
        if (!newPassword.trim()) {
            setError("New password is required.");
            return;
        }
        if (newPassword.length < 8) {
            setError("New password must contain at least 8 characters.");
            return;
        }
        if (!confirmPassword.trim()) {
            setError("Please confirm your new password.");
            return;
        }
        if (newPassword !==
            confirmPassword) {
            setError("New password and confirmation password do not match.");
            return;
        }
        if (currentPassword ===
            newPassword) {
            setError("New password must be different from your current password.");
            return;
        }
        /*
         * ==========================================================
         * SUBMIT
         * ==========================================================
         */
        try {
            setIsSubmitting(true);
            const response = await userApi.changePassword({
                currentPassword,
                newPassword,
                confirmPassword,
            });
            /*
             * ========================================================
             * UPDATE REDUX + LOCAL STORAGE
             * ========================================================
             *
             * The backend returns mustChangePassword=false
             * after the password is successfully changed.
             *
             * updateCurrentUser() updates:
             *
             * 1. Redux auth state
             * 2. localStorage user
             */
            if (response.user) {
                dispatch(updateCurrentUser(response.user));
            }
            /*
             * ========================================================
             * SUCCESS
             * ========================================================
             */
            setSuccess(response.message ||
                "Password changed successfully.");
            /*
             * Clear password fields.
             */
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            /*
             * Redirect to dashboard.
             *
             * Small delay allows the user to see
             * the success message.
             */
            window.setTimeout(() => {
                navigate("/dashboard", {
                    replace: true,
                });
            }, 1000);
        }
        catch (err) {
            /*
             * ========================================================
             * ERROR HANDLING
             * ========================================================
             */
            if (err instanceof Error &&
                err.message) {
                setError(err.message);
            }
            else {
                setError("Failed to change password. Please try again.");
            }
        }
        finally {
            setIsSubmitting(false);
        }
    };
    /*
     * ============================================================
     * PAGE
     * ============================================================
     */
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-gray-50 px-4 py-8", children: _jsx("div", { className: "w-full max-w-md", children: _jsxs("div", { className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsxs("div", { className: "border-b border-gray-200 px-6 py-6 text-center", children: [_jsx("div", { className: "mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100", children: _jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", className: "h-6 w-6 text-blue-600", children: [_jsx("rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2" }), _jsx("path", { d: "M7 11V7a5 5 0 0 1 10 0v4" })] }) }), _jsx("h1", { className: "text-2xl font-bold tracking-tight text-gray-900", children: "Change Your Password" }), _jsx("p", { className: "mt-2 text-sm leading-6 text-gray-500", children: "For security reasons, you must change your temporary password before continuing." })] }), _jsxs("div", { className: "p-6", children: [error && (_jsxs("div", { role: "alert", className: "mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700", children: [_jsx("p", { className: "font-semibold", children: "Unable to Change Password" }), _jsx("p", { className: "mt-1", children: error })] })), success && (_jsxs("div", { role: "status", className: "mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700", children: [_jsx("p", { className: "font-semibold", children: "Password Changed Successfully" }), _jsx("p", { className: "mt-1", children: success }), _jsx("p", { className: "mt-1 text-xs", children: "Redirecting to dashboard..." })] })), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", noValidate: true, children: [_jsxs("div", { children: [_jsxs("label", { htmlFor: "currentPassword", className: "mb-2 block text-sm font-medium text-gray-700", children: ["Current Password", _jsx("span", { className: "ml-1 text-red-500", children: "*" })] }), _jsx("input", { id: "currentPassword", name: "currentPassword", type: "password", value: currentPassword, onChange: (event) => setCurrentPassword(event.target.value), placeholder: "Enter your current password", autoComplete: "current-password", disabled: isSubmitting, required: true, className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100" })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "newPassword", className: "mb-2 block text-sm font-medium text-gray-700", children: ["New Password", _jsx("span", { className: "ml-1 text-red-500", children: "*" })] }), _jsx("input", { id: "newPassword", name: "newPassword", type: "password", value: newPassword, onChange: (event) => setNewPassword(event.target.value), placeholder: "Enter your new password", autoComplete: "new-password", minLength: 8, disabled: isSubmitting, required: true, className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100" }), _jsx("p", { className: "mt-1.5 text-xs text-gray-500", children: "Password must contain at least 8 characters." })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "confirmPassword", className: "mb-2 block text-sm font-medium text-gray-700", children: ["Confirm New Password", _jsx("span", { className: "ml-1 text-red-500", children: "*" })] }), _jsx("input", { id: "confirmPassword", name: "confirmPassword", type: "password", value: confirmPassword, onChange: (event) => setConfirmPassword(event.target.value), placeholder: "Confirm your new password", autoComplete: "new-password", minLength: 8, disabled: isSubmitting, required: true, className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100" })] }), _jsxs("div", { className: "rounded-lg border border-blue-100 bg-blue-50 p-4", children: [_jsx("p", { className: "text-sm font-semibold text-blue-900", children: "Password requirements" }), _jsxs("ul", { className: "mt-2 space-y-1 text-xs text-blue-800", children: [_jsx("li", { children: "\u2022 At least 8 characters" }), _jsx("li", { children: "\u2022 Must be different from your current password" }), _jsx("li", { children: "\u2022 New password and confirmation must match" })] })] }), _jsx("button", { type: "submit", disabled: isSubmitting ||
                                            !!success, className: "inline-flex h-11 w-full items-center justify-center rounded-md bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", children: isSubmitting ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" }), "Changing Password..."] })) : ("Change Password") })] })] }), _jsx("div", { className: "border-t border-gray-200 bg-gray-50 px-6 py-4 text-center", children: _jsx("p", { className: "text-xs text-gray-500", children: "Your password is securely encrypted before it is stored." }) })] }) }) }));
}
