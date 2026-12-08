import type { AuditLog } from "./auditLogTypes";

interface Props { logs: AuditLog[]; onView: (log: AuditLog) => void }

export default function AuditLogTable({ logs, onView }: Props) {
  if (!logs.length) return <p className="rounded-lg border p-6 text-gray-500">No audit logs match your filters.</p>;
  return (
    <div className="overflow-x-auto rounded-lg border bg-white">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 text-left"><tr>
          { ["Date", "User", "Action", "Entity", "Record", "Description", ""].map((h, i) => <th key={i} className="px-4 py-3">{h}</th>) }
        </tr></thead>
        <tbody className="divide-y">
          {logs.map(log => <tr key={log.id}>
            <td className="whitespace-nowrap px-4 py-3">{new Date(log.createdAt).toLocaleString()}</td>
            <td className="px-4 py-3">{log.user ? `${log.user.firstName} ${log.user.lastName}` : log.userId != null ? `User #${log.userId}` : "System / unknown"}</td>
            <td className="px-4 py-3 font-medium">{log.action}</td>
            <td className="px-4 py-3">{log.entity}</td>
            <td className="px-4 py-3">{log.entityId ?? "—"}</td>
            <td className="max-w-xs truncate px-4 py-3" title={log.description ?? ""}>{log.description || "—"}</td>
            <td className="px-4 py-3"><button type="button" onClick={() => onView(log)} className="text-blue-700 hover:underline">View</button></td>
          </tr>)}
        </tbody>
      </table>
    </div>
  );
}
