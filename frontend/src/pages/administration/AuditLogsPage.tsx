import { useMemo, useState } from "react";
import AuditLogTable from "../../features/audit-logs/AuditLogTable";
import { useGetAuditLogsQuery } from "../../features/audit-logs/auditLogApi";
import type { AuditLog } from "../../features/audit-logs/auditLogTypes";

const PAGE_SIZE = 20;
export default function AuditLogsPage() {
  const { data = [], isLoading, isError, refetch, isFetching } = useGetAuditLogsQuery();
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");
  const [entity, setEntity] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AuditLog | null>(null);

  const actions = useMemo(() => [...new Set(data.map(x => x.action))].sort(), [data]);
  const entities = useMemo(() => [...new Set(data.map(x => x.entity))].sort(), [data]);
  const filtered = useMemo(() => data.filter(log => {
    const haystack = [log.user?.firstName, log.user?.lastName, log.user?.email, log.userId, log.entityId, log.description, log.ipAddress].join(" ").toLowerCase();
    const day = log.createdAt.slice(0, 10);
    return (!search || haystack.includes(search.toLowerCase())) && (!action || log.action === action) && (!entity || log.entity === entity) && (!from || day >= from) && (!to || day <= to);
  }), [data, search, action, entity, from, to]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const changeFilter = (update: () => void) => { update(); setPage(1); };

  return <div className="space-y-5 p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-semibold">Audit Logs</h1><p className="text-sm text-gray-500">Read-only administrative activity history</p></div>
      <button type="button" onClick={() => refetch()} disabled={isFetching} className="rounded border px-4 py-2 disabled:opacity-50">{isFetching ? "Refreshing…" : "Refresh"}</button>
    </div>
    <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
      <input aria-label="Search logs" className="rounded border p-2" placeholder="Search user, ID, description…" value={search} onChange={e => changeFilter(() => setSearch(e.target.value))} />
      <select aria-label="Action" className="rounded border p-2" value={action} onChange={e => changeFilter(() => setAction(e.target.value))}><option value="">All actions</option>{actions.map(a => <option key={a} value={a}>{a}</option>)}</select>
      <select aria-label="Entity" className="rounded border p-2" value={entity} onChange={e => changeFilter(() => setEntity(e.target.value))}><option value="">All entities</option>{entities.map(a => <option key={a} value={a}>{a}</option>)}</select>
      <label className="flex items-center gap-2 text-sm">From <input type="date" className="min-w-0 flex-1 rounded border p-2" value={from} onChange={e => changeFilter(() => setFrom(e.target.value))}/></label>
      <label className="flex items-center gap-2 text-sm">To <input type="date" className="min-w-0 flex-1 rounded border p-2" value={to} onChange={e => changeFilter(() => setTo(e.target.value))}/></label>
    </div>
    {isLoading ? <p>Loading audit logs…</p> : isError ? <div role="alert" className="rounded border border-red-300 p-4">Could not load audit logs. Confirm you are signed in as ADMIN and the backend is running.</div> : <>
      <p className="text-sm text-gray-500">Showing {visible.length} of {filtered.length} matching logs ({data.length} loaded)</p>
      <AuditLogTable logs={visible} onView={setSelected}/>
      <div className="flex items-center justify-end gap-3"><button type="button" className="rounded border px-3 py-1 disabled:opacity-40" disabled={currentPage <= 1} onClick={() => setPage(x => Math.max(1, x - 1))}>Previous</button><span className="text-sm">Page {currentPage} of {totalPages}</span><button type="button" className="rounded border px-3 py-1 disabled:opacity-40" disabled={currentPage >= totalPages} onClick={() => setPage(x => x + 1)}>Next</button></div>
    </>}
    {selected && <div role="presentation" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelected(null)}><section role="dialog" aria-modal="true" aria-label="Audit log details" className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl" onClick={e => e.stopPropagation()}>
      <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-semibold">Audit log #{selected.id}</h2><button type="button" onClick={() => setSelected(null)} aria-label="Close details">✕</button></div>
      <dl className="grid grid-cols-[110px_1fr] gap-3 break-words text-sm">
        <dt className="font-semibold">Date</dt><dd>{new Date(selected.createdAt).toLocaleString()}</dd>
        <dt className="font-semibold">Action</dt><dd>{selected.action}</dd>
        <dt className="font-semibold">Entity</dt><dd>{selected.entity} #{selected.entityId ?? "—"}</dd>
        <dt className="font-semibold">User</dt><dd>{selected.user ? `${selected.user.firstName} ${selected.user.lastName} (${selected.user.role})` : selected.userId != null ? `User #${selected.userId}` : "System / unknown"}</dd>
        <dt className="font-semibold">Email</dt><dd>{selected.user?.email || "—"}</dd>
        <dt className="font-semibold">IP address</dt><dd>{selected.ipAddress || "—"}</dd>
        <dt className="font-semibold">Description</dt><dd className="whitespace-pre-wrap">{selected.description || "—"}</dd>
      </dl>
    </section></div>}
  </div>;
}
