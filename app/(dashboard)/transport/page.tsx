import { Suspense } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { PageLoading } from "@/components/ui/page-loading";
import { StatusBadge } from "@/components/ui/status-badge";
import { requirePageAuth } from "@/lib/auth";
import { listTransportOrders } from "@/lib/data/shipment-workspace";
import { getLocale } from "@/lib/i18n-server";
import { domainLabel, t } from "@/lib/i18n";
import { STATUS_TONES, TRANSPORT_STATUSES, TRANSPORT_STATUS_LABELS, type TransportStatus } from "@/lib/logistics";

type Search = Promise<{ status?: string; search?: string; page?: string }>;

async function TransportPageContent({ searchParams }: { searchParams: Search }) {
  await requirePageAuth("transport.view");
  const locale = await getLocale();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const result = await listTransportOrders({
    status: params.status || undefined,
    search: params.search?.trim() || undefined,
    page,
    pageSize: 20,
  });

  const query = (nextPage: number) => {
    const search = new URLSearchParams();
    if (params.status) search.set("status", params.status);
    if (params.search) search.set("search", params.search);
    search.set("page", String(nextPage));
    return `/transport?${search.toString()}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, "transport.title")}
        description={t(locale, "transport.subtitle")}
      />

      <form
        method="get"
        className="grid gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex sm:flex-wrap sm:items-end"
      >
        <label className="text-sm text-slate-700">
          {t(locale, "common.search")}
          <input
            name="search"
            defaultValue={params.search ?? ""}
            placeholder={t(locale, "transport.searchPlaceholder")}
            className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-sm text-slate-700">
          {t(locale, "common.status")}
          <select
            name="status"
            defaultValue={params.status ?? ""}
            className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">{t(locale, "common.all")}</option>
            {TRANSPORT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {domainLabel(locale, "transport", status, TRANSPORT_STATUS_LABELS[status])}
              </option>
            ))}
          </select>
        </label>
        <button className="w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto">
          {t(locale, "common.filter")}
        </button>
      </form>

      {result.rows.length === 0 ? (
        <EmptyState
          title={t(locale, "transport.emptyTitle")}
          description={t(locale, "transport.emptyDesc")}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-start text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 text-start">{t(locale, "transport.trip")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "customs.shipment")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "transport.route")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "transport.vehicleDriver")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "common.status")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "transport.pod")}</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{row.reference}</td>
                  <td className="px-4 py-3">
                    {row.shipment ? (
                      <Link href={`/shipments/${row.shipment.id}`} className="text-blue-700 hover:underline">
                        {row.shipment.reference}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.pickupLocation} → {row.deliveryLocation}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.vehicle?.plateNumber ?? "—"} / {row.driver?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={domainLabel(
                        locale,
                        "transport",
                        row.status,
                        TRANSPORT_STATUS_LABELS[row.status as TransportStatus] ?? row.status,
                      )}
                      tone={STATUS_TONES[row.status] ?? "neutral"}
                    />
                  </td>
                  <td className="px-4 py-3">
                    {row.proof ? t(locale, "transport.podRecorded") : t(locale, "transport.podPending")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          {result.total} {t(locale, "transport.noun")}
        </span>
        <div className="flex gap-2">
          {page > 1 && (
            <Link href={query(page - 1)} className="rounded border border-slate-300 px-3 py-1">
              {t(locale, "pagination.previous")}
            </Link>
          )}
          {page * result.pageSize < result.total && (
            <Link href={query(page + 1)} className="rounded border border-slate-300 px-3 py-1">
              {t(locale, "pagination.next")}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TransportPage(props: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <TransportPageContent {...props} />
    </Suspense>
  );
}
