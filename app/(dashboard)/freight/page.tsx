import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { requirePageAuth } from "@/lib/auth";
import { listFreightBookings } from "@/lib/data/shipment-workspace";
import {
  FREIGHT_BOOKING_STATUSES,
  FREIGHT_BOOKING_STATUS_LABELS,
  FREIGHT_MODE_LABELS,
  STATUS_TONES,
  type FreightBookingStatus,
  type FreightMode,
} from "@/lib/logistics";

type Search = Promise<{ status?: string; search?: string; page?: string }>;

async function FreightQueue({ searchParams }: { searchParams: Search }) {
  await requirePageAuth("freight.view");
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
      <div>
        <h1 className="text-2xl font-semibold">Freight bookings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Master movements with their B/L, vessel, containers and linked house shipments.
        </p>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-2">
        <label className="text-sm text-gray-700">
          Search
          <input
            name="search"
            defaultValue={params.search ?? ""}
            placeholder="Booking, B/L or AWB"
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
            {FREIGHT_BOOKING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {FREIGHT_BOOKING_STATUS_LABELS[status]}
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
          title="No freight bookings"
          description="Create a booking from a shipment workspace to record the international movement."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Booking</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Carrier</th>
                <th className="px-4 py-3">B/L / AWB</th>
                <th className="px-4 py-3">Shipments</th>
                <th className="px-4 py-3">Containers</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">{row.reference}</td>
                  <td className="px-4 py-3">
                    {FREIGHT_MODE_LABELS[row.mode as FreightMode] ?? row.mode}
                  </td>
                  <td className="px-4 py-3">{row.carrier?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {row.masterBlNumber ?? row.awbNumber ?? "—"}
                  </td>
                  <td className="px-4 py-3">{row._count.shipments}</td>
                  <td className="px-4 py-3">{row._count.containers}</td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={
                        FREIGHT_BOOKING_STATUS_LABELS[row.status as FreightBookingStatus] ?? row.status
                      }
                      tone={STATUS_TONES[row.status] ?? "neutral"}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{result.total} bookings</span>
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

export default function FreightPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading bookings…</p>}>
      <FreightQueue searchParams={searchParams} />
    </Suspense>
  );
}
