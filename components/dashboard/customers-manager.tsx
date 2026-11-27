"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { CustomerForm } from "@/components/dashboard/customer-form";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { readError } from "@/lib/client-api";
import type { CustomerDto } from "@/lib/dto";
import { CUSTOMER_STATUSES } from "@/lib/logistics";

const statusTone = {
  ACTIVE: "success",
  INACTIVE: "neutral",
  BLOCKED: "danger",
} as const;

export function CustomersManager({
  initialCustomers,
  initialTotal,
  initialPage,
  canCreate,
  canUpdate,
  canDelete,
}: {
  initialCustomers: CustomerDto[];
  initialTotal: number;
  initialPage: number;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [page, setPage] = useState(initialPage);
  const [total, setTotal] = useState(initialTotal);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<CustomerDto | "new" | null>(null);

  const load = useCallback(
    async (nextPage: number, searchTerm = search, statusFilter = status) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          pageSize: "20",
          ...(searchTerm ? { search: searchTerm } : {}),
          ...(statusFilter ? { status: statusFilter } : {}),
        });
        const response = await fetch(`/api/customers?${params}`);
        if (!response.ok) {
          setError(await readError(response));
          return;
        }
        const payload = await response.json();
        setCustomers(payload.data);
        setTotal(payload.pagination.total);
        setPage(nextPage);
      } catch {
        setError("Could not load customers.");
      } finally {
        setLoading(false);
      }
    },
    [search, status],
  );

  async function deactivate(customer: CustomerDto) {
    if (!window.confirm(`Deactivate ${customer.name}? Historical shipments and audit records are preserved.`)) {
      return;
    }
    setError(null);
    try {
      const response = await fetch(`/api/customers/${customer.id}`, { method: "DELETE" });
      if (!response.ok) {
        setError(await readError(response));
        return;
      }
      await load(page);
    } catch {
      setError("Could not deactivate the customer.");
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const term = searchInput.trim();
            setSearch(term);
            void load(1, term, status);
          }}
          className="flex flex-wrap items-end gap-2"
        >
          <label className="text-sm text-gray-700">
            Search
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name, code, email or phone"
              className="mt-1 block rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
            />
          </label>
          <label className="text-sm text-gray-700">
            Status
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                void load(1, search, event.target.value);
              }}
              className="mt-1 block rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
            >
              <option value="">All</option>
              {CUSTOMER_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <button className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white">
            Search
          </button>
        </form>

        {canCreate && (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            New customer
          </button>
        )}
      </div>

      <ErrorBanner message={error} />

      {customers.length === 0 && !loading ? (
        <EmptyState
          title="No customers found"
          description="Create a customer to start recording shipments and invoices."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm text-gray-800">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Shipments</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                    Loading…
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">
                      <Link href={`/customers/${customer.id}`} className="font-medium text-blue-700 hover:underline">
                        {customer.name}
                      </Link>
                      <div className="text-xs text-gray-500">
                        {customer.code} · {customer.type === "COMPANY" ? "Company" : "Individual"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{customer.email ?? "—"}</div>
                      <div className="text-xs text-gray-500">{customer.phone ?? ""}</div>
                    </td>
                    <td className="px-4 py-3">{customer.shipmentCount ?? 0}</td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={customer.status}
                        tone={statusTone[customer.status as keyof typeof statusTone] ?? "neutral"}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/customers/${customer.id}`}
                          className="rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50"
                        >
                          View
                        </Link>
                        {canUpdate && (
                          <button
                            type="button"
                            onClick={() => setEditing(customer)}
                            className="rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50"
                          >
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void deactivate(customer)}
                            className="rounded border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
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
        noun="customers"
        onPageChange={(next) => void load(next)}
      />

      {editing && (
        <Modal
          title={editing === "new" ? "New customer" : `Edit ${editing.name}`}
          onClose={() => setEditing(null)}
        >
          <CustomerForm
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
