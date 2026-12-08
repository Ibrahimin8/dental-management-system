import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function LoadingSpinner({ text = "Loading...", }) {
    return (_jsxs("div", { className: "flex min-h-40 items-center justify-center gap-3", children: [_jsx("div", { className: "h-6 w-6 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" }), _jsx("span", { className: "text-sm text-slate-500", children: text })] }));
}
