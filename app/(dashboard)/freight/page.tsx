import { Suspense } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { PageLoading } from "@/components/ui/page-loading";
import { StatusBadge } from "@/components/ui/status-badge";
import { requirePageAuth } from "@/lib/auth";
import { listFreightBookings } from "@/lib/data/shipment-workspace";
import { getLocale } from "@/lib/i18n-server";
import { domainLabel, t } from "@/lib/i18n";
import {
  FREIGHT_BOOKING_STATUSES,
  FREIGHT_BOOKING_STATUS_LABELS,
  FREIGHT_MODE_LABELS,
  STATUS_TONES,
  type FreightBookingStatus,
  type FreightMode,
} from "@/lib/logistics";

type Search = Promise<{ status?: string; search?: string; page?: string }>;

async function FreightPageContent({ searchParams }: { searchParams: Search }) {
  await requirePageAuth("freight.view");
  const locale = await getLocale();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const result = await listFreightBookings({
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
    return `/freight?${search.toString()}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, "freight.title")}
        description={t(locale, "freight.subtitle")}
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
            placeholder={t(locale, "freight.searchPlaceholder")}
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
            {FREIGHT_BOOKING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {domainLabel(locale, "freight", status, FREIGHT_BOOKING_STATUS_LABELS[status])}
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
          title={t(locale, "freight.emptyTitle")}
          description={t(locale, "freight.emptyDesc")}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-start text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 text-start">{t(locale, "freight.booking")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "shipments.mode")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "freight.carrier")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "freight.bl")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "freight.shipmentCount")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "freight.containerCount")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "common.status")}</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{row.reference}</td>
                  <td className="px-4 py-3">
                    {domainLabel(locale, "mode", row.mode, FREIGHT_MODE_LABELS[row.mode as FreightMode])}
                  </td>
                  <td className="px-4 py-3">{row.carrier?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.masterBlNumber ?? row.awbNumber ?? "—"}
                  </td>
                  <td className="px-4 py-3">{row._count.shipments}</td>
                  <td className="px-4 py-3">{row._count.containers}</td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={domainLabel(
                        locale,
                        "freight",
                        row.status,
                        FREIGHT_BOOKING_STATUS_LABELS[row.status as FreightBookingStatus] ?? row.status,
                      )}
                      tone={STATUS_TONES[row.status] ?? "neutral"}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          {result.total} {t(locale, "freight.noun")}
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

export default function FreightPage(props: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <FreightPageContent {...props} />
    </Suspense>
  );
}
