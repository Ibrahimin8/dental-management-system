import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, } from "react-router-dom";
export default function UnauthorizedPage() {
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-slate-100 px-4", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-7xl font-bold text-red-500", children: "403" }), _jsx("h1", { className: "mt-4 text-2xl font-bold", children: "Access Denied" }), _jsx("p", { className: "mt-2 text-slate-500", children: "You do not have permission to access this page." }), _jsx(Link, { to: "/dashboard", className: "mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white", children: "Back to Dashboard" })] }) }));
}
