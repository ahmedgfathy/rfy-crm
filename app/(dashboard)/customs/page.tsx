import Link from "next/link";
import { Suspense } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { requirePageAuth } from "@/lib/auth";
import { listCustomsCases } from "@/lib/data/shipment-workspace";
import { CUSTOMS_STATUSES, CUSTOMS_STATUS_LABELS, STATUS_TONES, type CustomsStatus } from "@/lib/logistics";

type Search = Promise<{ status?: string; search?: string; page?: string }>;

async function CustomsQueue({ searchParams }: { searchParams: Search }) {
  await requirePageAuth("customs.view");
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
      <div>
        <h1 className="text-2xl font-semibold">Customs clearance</h1>
        <p className="mt-1 text-sm text-gray-500">
          Every clearance case has its own stages, inspections, payments and release record.
        </p>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-2">
        <label className="text-sm text-gray-700">
          Search
          <input
            name="search"
            defaultValue={params.search ?? ""}
            placeholder="Case, declaration or shipment"
            className="mt-1 block rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-sm text-gray-700">
          Status
          <select
            name="status"
            defaultValue={params.status ?? ""}
            className="mt-1 block rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">All</option>
            {CUSTOMS_STATUSES.map((status) => (
              <option key={status} value={status}>
                {CUSTOMS_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        <button className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white">
          Filter
        </button>
      </form>

      {result.rows.length === 0 ? (
        <EmptyState
          title="No customs cases"
          description="Open a customs case from a shipment workspace to start clearance."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Case</th>
                <th className="px-4 py-3">Shipment</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Broker</th>
                <th className="px-4 py-3">Declaration</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.id} className="border-t border-gray-100">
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
                      label={CUSTOMS_STATUS_LABELS[row.status as CustomsStatus] ?? row.status}
                      tone={STATUS_TONES[row.status] ?? "neutral"}
                    />
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {row.updatedAt.toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{result.total} cases</span>
        <div className="flex gap-2">
          {page > 1 && (
            <Link href={query(page - 1)} className="rounded border border-gray-300 px-3 py-1">
              Previous
            </Link>
          )}
          {page * result.pageSize < result.total && (
            <Link href={query(page + 1)} className="rounded border border-gray-300 px-3 py-1">
              Next
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CustomsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading customs cases…</p>}>
      <CustomsQueue searchParams={searchParams} />
    </Suspense>
  );
}
