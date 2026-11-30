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
import { domainLabel, t, type Locale } from "@/lib/i18n";
import {
  SHIPMENT_STATUSES,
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
  locale,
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
  locale: Locale;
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
        setError(t(locale, "shipments.loadError"));
      } finally {
        setLoading(false);
      }
    },
    [search, status, transportMode, locale],
  );

  async function cancelShipment(shipment: ShipmentDto) {
    if (
      !window.confirm(
        t(locale, "shipments.archiveConfirm").replace("{ref}", shipment.reference),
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
      setError(t(locale, "shipments.archiveError"));
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="space-y-3 sm:flex sm:flex-wrap sm:items-end sm:justify-between sm:gap-4 sm:space-y-0">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const term = searchInput.trim();
              setSearch(term);
              void load(1, term, status, transportMode);
            }}
            className="grid w-full gap-2 sm:grid-cols-2 lg:flex lg:w-auto lg:flex-wrap lg:items-end"
          >
            <label className="text-sm font-medium text-slate-700">
              {t(locale, "shipments.search")}
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder={t(locale, "shipments.searchPlaceholder")}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 sm:w-auto"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              {t(locale, "shipments.status")}
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  void load(1, search, event.target.value, transportMode);
                }}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 sm:w-auto"
              >
                <option value="">{t(locale, "shipments.all")}</option>
                {SHIPMENT_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {t(locale, `status.${item}` as Parameters<typeof t>[1])}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              {t(locale, "shipments.mode")}
              <select
                value={transportMode}
                onChange={(event) => {
                  setTransportMode(event.target.value);
                  void load(1, search, status, event.target.value);
                }}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 sm:w-auto"
              >
                <option value="">{t(locale, "shipments.all")}</option>
                {TRANSPORT_MODES.map((item) => (
                  <option key={item} value={item}>
                    {domainLabel(locale, "mode", item, TRANSPORT_MODE_LABELS[item])}
                  </option>
                ))}
              </select>
            </label>
            <button className="w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto">
              {t(locale, "shipments.search")}
            </button>
          </form>

          {canCreate && (
            <button
              type="button"
              onClick={() => setEditing("new")}
              disabled={customers.length === 0}
              title={customers.length === 0 ? t(locale, "shipments.customerFirst") : undefined}
              className="w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
            >
              {t(locale, "shipments.new")}
            </button>
          )}
        </div>
      </div>

      <ErrorBanner message={error} />

      {customers.length === 0 && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {t(locale, "shipments.noCustomers")}
        </p>
      )}

      {shipments.length === 0 && !loading ? (
        <EmptyState
          title={t(locale, "shipments.emptyTitle")}
          description={t(locale, "shipments.emptyDesc")}
        />
      ) : (
        <>
        <ul className="space-y-3 md:hidden">
          {shipments.map((shipment) => (
            <li
              key={shipment.id}
              className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <Link
                  href={`/shipments/${shipment.id}`}
                  className="text-sm font-semibold text-blue-700 hover:underline"
                >
                  {shipment.reference}
                </Link>
                <StatusBadge
                  label={t(locale, `status.${shipment.status}` as Parameters<typeof t>[1])}
                  tone={
                    SHIPMENT_STATUS_TONES[
                      shipment.status as keyof typeof SHIPMENT_STATUS_TONES
                    ] ?? "neutral"
                  }
                />
              </div>
              <p className="text-sm text-slate-800">{shipment.customerName}</p>
              <p className="text-xs text-slate-500">
                {[shipment.originCity, shipment.destinationCity]
                  .filter(Boolean)
                  .join(" → ") || "—"}{" · "}
                {domainLabel(
                  locale,
                  "mode",
                  shipment.transportMode,
                  TRANSPORT_MODE_LABELS[
                    shipment.transportMode as keyof typeof TRANSPORT_MODE_LABELS
                  ] ?? shipment.transportMode,
                )}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href={`/shipments/${shipment.id}`}
                  className="rounded border border-slate-300 px-3 py-2 text-xs hover:bg-slate-50"
                >
                  {t(locale, "shipments.view")}
                </Link>
                {canUpdate && (
                  <button
                    type="button"
                    onClick={() => setEditing(shipment)}
                    className="rounded border border-slate-300 px-3 py-2 text-xs hover:bg-slate-50"
                  >
                    {t(locale, "shipments.edit")}
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => void cancelShipment(shipment)}
                    className="rounded border border-rose-200 px-3 py-2 text-xs text-rose-700 hover:bg-rose-50"
                  >
                    {t(locale, "shipments.archive")}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block shadow-sm">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">{t(locale, "shipments.reference")}</th>
                <th className="px-4 py-3">{t(locale, "shipments.customer")}</th>
                <th className="px-4 py-3">{t(locale, "shipments.route")}</th>
                <th className="px-4 py-3">{t(locale, "shipments.mode")}</th>
                <th className="px-4 py-3">{t(locale, "shipments.status")}</th>
                <th className="px-4 py-3 text-end">{t(locale, "shipments.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                    {t(locale, "shipments.loading")}
                  </td>
                </tr>
              ) : (
                shipments.map((shipment) => (
                  <tr key={shipment.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      <Link
                        href={`/shipments/${shipment.id}`}
                        className="font-medium text-blue-700 hover:underline"
                      >
                        {shipment.reference}
                      </Link>
                      <div className="text-xs text-slate-500">
                        {new Date(shipment.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-4 py-3">{shipment.customerName}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {[shipment.originCity, shipment.destinationCity].filter(Boolean).join(" → ") ||
                        "—"}
                    </td>
                    <td className="px-4 py-3">
                      {domainLabel(
                        locale,
                        "mode",
                        shipment.transportMode,
                        TRANSPORT_MODE_LABELS[
                          shipment.transportMode as keyof typeof TRANSPORT_MODE_LABELS
                        ] ?? shipment.transportMode,
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={t(locale, `status.${shipment.status}` as Parameters<typeof t>[1])}
                        tone={
                          SHIPMENT_STATUS_TONES[
                            shipment.status as keyof typeof SHIPMENT_STATUS_TONES
                          ] ?? "neutral"
                        }
                      />
                    </td>
                    <td className="px-4 py-3 text-end">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/shipments/${shipment.id}`}
                          className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50"
                        >
                          {t(locale, "shipments.view")}
                        </Link>
                        {canUpdate && (
                          <button
                            type="button"
                            onClick={() => setEditing(shipment)}
                            className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50"
                          >
                            {t(locale, "shipments.edit")}
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void cancelShipment(shipment)}
                            className="rounded border border-rose-200 px-2 py-1 text-xs text-rose-700 hover:bg-rose-50"
                          >
                            {t(locale, "shipments.archive")}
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
        </>
      )}

      <Pagination
        page={page}
        pageSize={20}
        total={total}
        noun={t(locale, "shipments.noun")}
        previousLabel={t(locale, "pagination.previous")}
        nextLabel={t(locale, "pagination.next")}
        pageLabel={t(locale, "pagination.page")}
        onPageChange={(next) => void load(next)}
      />

      {editing && (
        <Modal
          title={
            editing === "new"
              ? t(locale, "shipments.new")
              : `${t(locale, "shipments.edit")} ${editing.reference}`
          }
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
