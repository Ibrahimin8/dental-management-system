import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function EmptyState({ title, message, }) {
    return (_jsxs("div", { className: "rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center", children: [_jsx("div", { className: "mx-auto mb-3 text-4xl", children: "\uD83D\uDCCB" }), _jsx("h3", { className: "font-semibold text-slate-800", children: title }), message && (_jsx("p", { className: "mt-1 text-sm text-slate-500", children: message }))] }));
}
