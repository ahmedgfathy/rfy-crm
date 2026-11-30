import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { PageLoading } from "@/components/ui/page-loading";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { requirePageAuth } from "@/lib/auth";
import { listCustomsCases } from "@/lib/data/shipment-workspace";
import { getLocale } from "@/lib/i18n-server";
import { domainLabel, t } from "@/lib/i18n";
import { CUSTOMS_STATUSES, CUSTOMS_STATUS_LABELS, STATUS_TONES, type CustomsStatus } from "@/lib/logistics";

type Search = Promise<{ status?: string; search?: string; page?: string }>;

async function CustomsPageContent({ searchParams }: { searchParams: Search }) {
  await requirePageAuth("customs.view");
  const locale = await getLocale();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const result = await listCustomsCases({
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
    return `/customs?${search.toString()}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, "customs.title")}
        description={t(locale, "customs.subtitle")}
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
            placeholder={t(locale, "customs.searchPlaceholder")}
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
            {CUSTOMS_STATUSES.map((status) => (
              <option key={status} value={status}>
                {domainLabel(locale, "customs", status, CUSTOMS_STATUS_LABELS[status])}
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
          title={t(locale, "customs.emptyTitle")}
          description={t(locale, "customs.emptyDesc")}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-start text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 text-start">{t(locale, "customs.case")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "customs.shipment")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "customs.type")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "customs.broker")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "customs.declaration")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "customs.stage")}</th>
                <th className="px-4 py-3 text-start">{t(locale, "customs.updated")}</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{row.reference}</td>
                  <td className="px-4 py-3">
                    <Link href={`/shipments/${row.shipment.id}`} className="text-blue-700 hover:underline">
                      {row.shipment.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{row.type}</td>
                  <td className="px-4 py-3">{row.broker?.name ?? "—"}</td>
                  <td className="px-4 py-3">{row.declarationNumber ?? "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={domainLabel(
                        locale,
                        "customs",
                        row.status,
                        CUSTOMS_STATUS_LABELS[row.status as CustomsStatus] ?? row.status,
                      )}
                      tone={STATUS_TONES[row.status] ?? "neutral"}
                    />
                  </td>
                  <td className="px-4 py-3 text-slate-500">{row.updatedAt.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          {result.total} {t(locale, "customs.noun")}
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

export default function CustomsPage(props: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <CustomsPageContent {...props} />
    </Suspense>
  );
}
