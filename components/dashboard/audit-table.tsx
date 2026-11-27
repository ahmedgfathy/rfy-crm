"use client";

import { useCallback, useState } from "react";
import type { AuditLogDto } from "@/lib/dto";

const ACTIONS = [
  "LOGIN_SUCCESS",
  "LOGIN_FAILURE",
  "LOGOUT",
  "CREATE_USER",
  "UPDATE_USER",
  "DELETE_USER",
  "UPDATE_USER_ROLES",
  "CREATE_ROLE",
  "UPDATE_ROLE",
  "DELETE_ROLE",
  "PERMISSION_DENIED",
];

type Filters = { action: string; from: string; to: string };

export function AuditTable({
  initialLogs,
  initialTotal,
  initialPage,
}: {
  initialLogs: AuditLogDto[];
  initialTotal: number;
  initialPage: number;
}) {
  const [logs, setLogs] = useState<AuditLogDto[]>(initialLogs);
  const [page, setPage] = useState(initialPage);
  const [total, setTotal] = useState(initialTotal);
  const [action, setAction] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [applied, setApplied] = useState<Filters>({ action: "", from: "", to: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (nextPage: number, filters: Filters = applied) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        pageSize: "20",
        ...(filters.action ? { action: filters.action } : {}),
        ...(filters.from ? { from: new Date(filters.from).toISOString() } : {}),
        ...(filters.to ? { to: new Date(filters.to).toISOString() } : {}),
      });
      const response = await fetch(`/api/audit?${params}`);
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setError(payload?.error?.message ?? "Could not load audit logs.");
        return;
      }
      const payload = await response.json();
      setLogs(payload.data);
      setTotal(payload.pagination.total);
      setPage(nextPage);
    } catch {
      setError("Could not load audit logs.");
    } finally {
      setLoading(false);
    }
  }, [applied]);

  return (
    <section className="space-y-6">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const filters = { action, from, to };
          setApplied(filters);
          void load(1, filters);
        }}
        className="flex flex-wrap items-end gap-3"
      >
        <label className="text-sm text-gray-700">
          Action
          <select
            value={action}
            onChange={(event) => setAction(event.target.value)}
            className="mt-1 block rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          >
            <option value="">All</option>
            {ACTIONS.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="text-sm text-gray-700">
          From
          <input
            type="datetime-local"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            className="mt-1 block rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </label>
        <label className="text-sm text-gray-700">
          To
          <input
            type="datetime-local"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            className="mt-1 block rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </label>
        <button className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white">Filter</button>
      </form>

      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-left text-xs text-gray-800">
          <thead className="bg-gray-50 uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-3 py-3">When</th>
              <th className="px-3 py-3">User</th>
              <th className="px-3 py-3">Action</th>
              <th className="px-3 py-3">Resource</th>
              <th className="px-3 py-3">Metadata</th>
              <th className="px-3 py-3">IP</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-gray-500">Loading…</td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-gray-500">No audit records found.</td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="border-t border-gray-100 align-top">
                  <td className="whitespace-nowrap px-3 py-3">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="px-3 py-3">{log.userEmail ?? "System / anonymous"}</td>
                  <td className="whitespace-nowrap px-3 py-3 font-medium">{log.action}</td>
                  <td className="px-3 py-3">
                    {log.resourceType}
                    {log.resourceId ? ` · ${log.resourceId.slice(0, 8)}` : ""}
                  </td>
                  <td className="max-w-xs px-3 py-3">
                    <code className="break-all text-gray-600">
                      {log.metadata ? JSON.stringify(log.metadata) : "—"}
                    </code>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">{log.ipAddress ?? "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3 text-sm text-gray-600">
        <button
          disabled={page <= 1}
          onClick={() => void load(page - 1)}
          className="rounded border border-gray-300 px-3 py-1 disabled:opacity-50"
        >
          Previous
        </button>
        <span>Page {page} · {total} records</span>
        <button
          disabled={page * 20 >= total}
          onClick={() => void load(page + 1)}
          className="rounded border border-gray-300 px-3 py-1 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </section>
  );
}
