import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function ErrorMessage({ message = "Something went wrong.", onRetry, }) {
    return (_jsxs("div", { className: "rounded-xl border border-red-200 bg-red-50 p-6", children: [_jsx("h3", { className: "font-semibold text-red-800", children: "Unable to load data" }), _jsx("p", { className: "mt-1 text-sm text-red-600", children: message }), onRetry && (_jsx("button", { onClick: onRetry, className: "mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700", children: "Try again" }))] }));
}
