"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { SupplierForm } from "@/components/dashboard/supplier-form";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { readError } from "@/lib/client-api";
import type { SupplierDto } from "@/lib/dto";
import {
  SUPPLIER_STATUSES,
  SUPPLIER_TYPES,
  SUPPLIER_TYPE_LABELS,
} from "@/lib/logistics";

const statusTone = {
  ACTIVE: "success",
  INACTIVE: "neutral",
  BLOCKED: "danger",
} as const;

export function SuppliersManager({
  initialSuppliers,
  initialTotal,
  initialPage,
  canCreate,
  canUpdate,
  canDelete,
}: {
  initialSuppliers: SupplierDto[];
  initialTotal: number;
  initialPage: number;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [page, setPage] = useState(initialPage);
  const [total, setTotal] = useState(initialTotal);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<SupplierDto | "new" | null>(null);

  const load = useCallback(
    async (
      nextPage: number,
      searchTerm = search,
      typeFilter = type,
      statusFilter = status,
    ) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          pageSize: "20",
          ...(searchTerm ? { search: searchTerm } : {}),
          ...(typeFilter ? { type: typeFilter } : {}),
          ...(statusFilter ? { status: statusFilter } : {}),
        });
        const response = await fetch(`/api/suppliers?${params}`);
        if (!response.ok) {
          setError(await readError(response));
          return;
        }
        const payload = await response.json();
        setSuppliers(payload.data);
        setTotal(payload.pagination.total);
        setPage(nextPage);
      } catch {
        setError("Could not load suppliers.");
      } finally {
        setLoading(false);
      }
    },
    [search, status, type],
  );

  async function deactivate(supplier: SupplierDto) {
    if (!window.confirm(`Deactivate ${supplier.name}? Historical records are preserved.`)) {
      return;
    }
    setError(null);
    try {
      const response = await fetch(`/api/suppliers/${supplier.id}`, { method: "DELETE" });
      if (!response.ok) {
        setError(await readError(response));
        return;
      }
      await load(page);
    } catch {
      setError("Could not deactivate the supplier.");
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const term = searchInput.trim();
              setSearch(term);
              void load(1, term, type, status);
            }}
            className="flex flex-wrap items-end gap-2"
          >
            <label className="text-sm font-medium text-slate-700">
              Search
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Name, code, email or phone"
                className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Type
              <select
                value={type}
                onChange={(event) => {
                  setType(event.target.value);
                  void load(1, search, event.target.value, status);
                }}
                className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              >
                <option value="">All</option>
                {SUPPLIER_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {SUPPLIER_TYPE_LABELS[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Status
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  void load(1, search, type, event.target.value);
                }}
                className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              >
                <option value="">All</option>
                {SUPPLIER_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800">
              Search
            </button>
          </form>

          {canCreate && (
            <button
              type="button"
              onClick={() => setEditing("new")}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              New supplier
            </button>
          )}
        </div>
      </div>

      <ErrorBanner message={error} />

      {suppliers.length === 0 && !loading ? (
        <EmptyState
          title="No suppliers found"
          description="Add carriers, freight forwarders and customs brokers here."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Shipments</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                    Loading…
                  </td>
                </tr>
              ) : (
                suppliers.map((supplier) => (
                  <tr key={supplier.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      <Link href={`/suppliers/${supplier.id}`} className="font-medium text-blue-700 hover:underline">
                        {supplier.name}
                      </Link>
                      <div className="text-xs text-slate-500">{supplier.code}</div>
                    </td>
                    <td className="px-4 py-3">
                      {SUPPLIER_TYPE_LABELS[supplier.type as keyof typeof SUPPLIER_TYPE_LABELS] ?? supplier.type}
                    </td>
                    <td className="px-4 py-3">
                      <div>{supplier.contactName ?? "—"}</div>
                      <div className="text-xs text-slate-500">{supplier.phone ?? supplier.email ?? ""}</div>
                    </td>
                    <td className="px-4 py-3">{supplier.shipmentCount ?? 0}</td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={supplier.status}
                        tone={statusTone[supplier.status as keyof typeof statusTone] ?? "neutral"}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/suppliers/${supplier.id}`}
                          className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50"
                        >
                          View
                        </Link>
                        {canUpdate && (
                          <button
                            type="button"
                            onClick={() => setEditing(supplier)}
                            className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50"
                          >
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void deactivate(supplier)}
                            className="rounded border border-rose-200 px-2 py-1 text-xs text-rose-700 hover:bg-rose-50"
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        pageSize={20}
        total={total}
        noun="suppliers"
        onPageChange={(next) => void load(next)}
      />

      {editing && (
        <Modal
          title={editing === "new" ? "New supplier" : `Edit ${editing.name}`}
          onClose={() => setEditing(null)}
        >
          <SupplierForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? null : editing}
            onCancel={() => setEditing(null)}
            onSaved={async () => {
              setEditing(null);
              await load(editing === "new" ? 1 : page);
            }}
          />
        </Modal>
      )}
    </section>
  );
}
