"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ShipmentForm } from "@/components/dashboard/shipment-form";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { readError } from "@/lib/client-api";
import type { ShipmentDto } from "@/lib/dto";
import {
  SHIPMENT_STATUSES,
  SHIPMENT_STATUS_LABELS,
  SHIPMENT_STATUS_TONES,
  TRANSPORT_MODES,
  TRANSPORT_MODE_LABELS,
} from "@/lib/logistics";

type Option = { id: string; name: string; code?: string };
type UserOption = { id: string; name: string | null; email: string };

export function ShipmentsManager({
  initialShipments,
  initialTotal,
  initialPage,
  customers,
  suppliers,
  users,
  canCreate,
  canUpdate,
  canDelete,
}: {
  initialShipments: ShipmentDto[];
  initialTotal: number;
  initialPage: number;
  customers: Option[];
  suppliers: Option[];
  users: UserOption[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const [shipments, setShipments] = useState(initialShipments);
  const [page, setPage] = useState(initialPage);
  const [total, setTotal] = useState(initialTotal);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [transportMode, setTransportMode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<ShipmentDto | "new" | null>(null);

  const load = useCallback(
    async (
      nextPage: number,
      searchTerm = search,
      statusFilter = status,
      modeFilter = transportMode,
    ) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          pageSize: "20",
          ...(searchTerm ? { search: searchTerm } : {}),
          ...(statusFilter ? { status: statusFilter } : {}),
          ...(modeFilter ? { transportMode: modeFilter } : {}),
        });
        const response = await fetch(`/api/shipments?${params}`);
        if (!response.ok) {
          setError(await readError(response));
          return;
        }
        const payload = await response.json();
        setShipments(payload.data);
        setTotal(payload.pagination.total);
        setPage(nextPage);
      } catch {
        setError("Could not load shipments.");
      } finally {
        setLoading(false);
      }
    },
    [search, status, transportMode],
  );

  async function cancelShipment(shipment: ShipmentDto) {
    if (
      !window.confirm(
        `Archive shipment ${shipment.reference}? It will be hidden from the active list but its history is preserved.`,
      )
    ) {
      return;
    }
    setError(null);
    try {
      const response = await fetch(`/api/shipments/${shipment.id}`, { method: "DELETE" });
      if (!response.ok) {
        setError(await readError(response));
        return;
      }
      await load(page);
    } catch {
      setError("Could not archive the shipment.");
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
            void load(1, term, status, transportMode);
          }}
          className="flex flex-wrap items-end gap-2"
        >
          <label className="text-sm text-gray-700">
            Search
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Reference, cargo or customer"
              className="mt-1 block rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
            />
          </label>
          <label className="text-sm text-gray-700">
            Status
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                void load(1, search, event.target.value, transportMode);
              }}
              className="mt-1 block rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
            >
              <option value="">All</option>
              {SHIPMENT_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {SHIPMENT_STATUS_LABELS[item]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm text-gray-700">
            Mode
            <select
              value={transportMode}
              onChange={(event) => {
                setTransportMode(event.target.value);
                void load(1, search, status, event.target.value);
              }}
              className="mt-1 block rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
            >
              <option value="">All</option>
              {TRANSPORT_MODES.map((item) => (
                <option key={item} value={item}>
                  {TRANSPORT_MODE_LABELS[item]}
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
            disabled={customers.length === 0}
            title={customers.length === 0 ? "Create a customer first" : undefined}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            New shipment
          </button>
        )}
      </div>

      <ErrorBanner message={error} />

      {customers.length === 0 && (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Add a customer before creating your first shipment.
        </p>
      )}

      {shipments.length === 0 && !loading ? (
        <EmptyState
          title="No shipments found"
          description="Create a shipment to start tracking cargo, documents and costs."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm text-gray-800">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                    Loading…
                  </td>
                </tr>
              ) : (
                shipments.map((shipment) => (
                  <tr key={shipment.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">
                      <Link
                        href={`/shipments/${shipment.id}`}
                        className="font-medium text-blue-700 hover:underline"
                      >
                        {shipment.reference}
                      </Link>
                      <div className="text-xs text-gray-500">
                        {new Date(shipment.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-4 py-3">{shipment.customerName}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {[shipment.originCity, shipment.destinationCity].filter(Boolean).join(" → ") ||
                        "—"}
                    </td>
                    <td className="px-4 py-3">
                      {TRANSPORT_MODE_LABELS[
                        shipment.transportMode as keyof typeof TRANSPORT_MODE_LABELS
                      ] ?? shipment.transportMode}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={
                          SHIPMENT_STATUS_LABELS[
                            shipment.status as keyof typeof SHIPMENT_STATUS_LABELS
                          ] ?? shipment.status
                        }
                        tone={
                          SHIPMENT_STATUS_TONES[
                            shipment.status as keyof typeof SHIPMENT_STATUS_TONES
                          ] ?? "neutral"
                        }
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/shipments/${shipment.id}`}
                          className="rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50"
                        >
                          View
                        </Link>
                        {canUpdate && (
                          <button
                            type="button"
                            onClick={() => setEditing(shipment)}
                            className="rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50"
                          >
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void cancelShipment(shipment)}
                            className="rounded border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                          >
                            Archive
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
        noun="shipments"
        onPageChange={(next) => void load(next)}
      />

      {editing && (
        <Modal
          title={editing === "new" ? "New shipment" : `Edit ${editing.reference}`}
          onClose={() => setEditing(null)}
        >
          <ShipmentForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? null : editing}
            customers={customers}
            suppliers={suppliers}
            users={users}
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
