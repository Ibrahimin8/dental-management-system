import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState, } from "react";
import { Link, useNavigate, useParams, } from "react-router-dom";
import UserForm from "../../features/users/UserForm";
import { userApi } from "../../features/users/userApi";
export default function UserEditPage() {
    const { id, } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    // =========================================================
    // LOAD USER
    // =========================================================
    useEffect(() => {
        const loadUser = async () => {
            if (!id) {
                setError("User ID is missing.");
                setLoading(false);
                return;
            }
            const userId = Number(id);
            if (!Number.isInteger(userId) ||
                userId <= 0) {
                setError("Invalid user ID.");
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                setError("");
                const data = await userApi.getById(userId);
                setUser(data);
            }
            catch (err) {
                if (err instanceof Error &&
                    err.message) {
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
        loadUser();
    }, [id]);
    // =========================================================
    // UPDATE USER
    // =========================================================
    const handleSubmit = async (payload) => {
        if (!id) {
            throw new Error("User ID is missing.");
        }
        const userId = Number(id);
        try {
            setIsSubmitting(true);
            setError("");
            setSuccess("");
            const response = await userApi.update(userId, payload);
            setSuccess(response.message ||
                "User updated successfully.");
            /*
             * Navigate back to user details.
             */
            window.setTimeout(() => {
                navigate(`/users/${userId}`);
            }, 800);
        }
        catch (err) {
            if (err instanceof Error &&
                err.message) {
                setError(err.message);
                /*
                 * Re-throw so UserForm can also
                 * display the error.
                 */
                throw err;
            }
            const message = "Failed to update user.";
            setError(message);
            throw new Error(message);
        }
        finally {
            setIsSubmitting(false);
        }
    };
    // =========================================================
    // LOADING USER
    // =========================================================
    if (loading) {
        return (_jsx("div", { className: "flex min-h-[400px] items-center justify-center", children: _jsxs("div", { className: "flex flex-col items-center gap-4", children: [_jsx("div", { className: "h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" }), _jsx("p", { className: "text-sm text-gray-500", children: "Loading user..." })] }) }));
    }
    // =========================================================
    // ERROR / USER NOT FOUND
    // =========================================================
    if (error && !user) {
        return (_jsxs("div", { className: "space-y-6", children: [_jsx(Link, { to: "/users", className: "text-sm text-blue-600 hover:underline", children: "\u2190 Back to Users" }), _jsxs("div", { className: "rounded-xl border border-red-200 bg-red-50 p-6", children: [_jsx("h1", { className: "text-lg font-semibold text-red-800", children: "Unable to load user" }), _jsx("p", { className: "mt-2 text-sm text-red-700", children: error }), _jsx("button", { type: "button", onClick: () => navigate("/users"), className: "mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700", children: "Back to Users" })] })] }));
    }
    if (!user) {
        return null;
    }
    // =========================================================
    // PAGE
    // =========================================================
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx(Link, { to: `/users/${user.id}`, className: "text-sm text-gray-500 hover:text-blue-600", children: "\u2190 Back to User" }), _jsx("h1", { className: "mt-2 text-2xl font-bold text-gray-900", children: "Edit User" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Update user information and system role." })] }), success && (_jsxs("div", { className: "rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700", children: [_jsx("p", { className: "font-semibold", children: "User Updated Successfully" }), _jsx("p", { className: "mt-1", children: success }), _jsx("p", { className: "mt-1 text-xs", children: "Redirecting..." })] })), error && (_jsxs("div", { className: "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700", children: [_jsx("p", { className: "font-semibold", children: "Unable to Update User" }), _jsx("p", { className: "mt-1", children: error })] })), _jsxs("div", { className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm", children: [_jsxs("div", { className: "border-b border-gray-200 px-6 py-5", children: [_jsx("h2", { className: "text-lg font-semibold", children: "User Information" }), _jsx("p", { className: "mt-1 text-sm text-gray-500", children: "Update the user's personal information, password, or role." })] }), _jsx("div", { className: "p-6", children: _jsx(UserForm, { user: user, onSubmit: handleSubmit, onCancel: () => navigate(`/users/${user.id}`), loading: isSubmitting }) })] })] }));
}
