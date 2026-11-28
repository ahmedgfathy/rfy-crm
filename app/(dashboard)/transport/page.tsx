import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { requirePageAuth } from "@/lib/auth";
import { listTransportOrders } from "@/lib/data/shipment-workspace";
import { STATUS_TONES, TRANSPORT_STATUSES, TRANSPORT_STATUS_LABELS, type TransportStatus } from "@/lib/logistics";

type Search = Promise<{ status?: string; search?: string; page?: string }>;

async function TransportQueue({ searchParams }: { searchParams: Search }) {
  await requirePageAuth("transport.view");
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
      <div>
        <h1 className="text-2xl font-semibold">Transport orders</h1>
        <p className="mt-1 text-sm text-gray-500">
          Dispatch, pickup, transit, delivery and proof of delivery — with container return tracking.
        </p>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-2">
        <label className="text-sm text-gray-700">
          Search
          <input
            name="search"
            defaultValue={params.search ?? ""}
            placeholder="Trip, location or shipment"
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
            {TRANSPORT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {TRANSPORT_STATUS_LABELS[status]}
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
          title="No transport orders"
          description="Create a transport order from a shipment workspace after customs release."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Trip</th>
                <th className="px-4 py-3">Shipment</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Vehicle / driver</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">POD</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.id} className="border-t border-gray-100">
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
                  <td className="px-4 py-3 text-gray-600">
                    {row.pickupLocation} → {row.deliveryLocation}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {row.vehicle?.plateNumber ?? "—"} / {row.driver?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={TRANSPORT_STATUS_LABELS[row.status as TransportStatus] ?? row.status}
                      tone={STATUS_TONES[row.status] ?? "neutral"}
                    />
                  </td>
                  <td className="px-4 py-3">{row.proof ? "Recorded" : "Pending"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{result.total} transport orders</span>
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

export default function TransportPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading transport orders…</p>}>
      <TransportQueue searchParams={searchParams} />
    </Suspense>
  );
}
