import { Suspense } from "react";
import Link from "next/link";
import { requirePageAuth } from "@/lib/auth";
import { getDashboardStats } from "@/lib/data/dashboard";
import { SHIPMENT_STATUS_LABELS, SHIPMENT_STATUS_TONES } from "@/lib/logistics";
import { hasPermission } from "@/lib/permissions";
import { StatusBadge } from "@/components/ui/status-badge";

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

async function Overview() {
  const auth = await requirePageAuth();
  const stats = await getDashboardStats(auth);
  const firstName = auth.user.name?.split(" ")[0] || auth.user.email;
  const canSeeCustomers = hasPermission(auth.permissions, "customers.view");
  const canSeeSuppliers = hasPermission(auth.permissions, "suppliers.view");
  const canSeeShipments = hasPermission(auth.permissions, "shipments.view");
  const canSeeUsers = hasPermission(auth.permissions, "users.view");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Operations overview</h1>
        <p className="mt-1 text-sm text-gray-500">
          Signed in as {firstName} · Roles: {auth.roles.join(", ") || "none"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {canSeeShipments && (
          <>
            <StatCard label="Active shipments" value={stats.totalShipments} />
            <StatCard label="Awaiting action" value={stats.pendingShipments} hint="Draft or booked" />
            <StatCard label="In progress" value={stats.inProgressShipments} />
            <StatCard label="Delivered" value={stats.deliveredShipments} />
          </>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {canSeeCustomers && <StatCard label="Active customers" value={stats.customerCount} />}
        {canSeeSuppliers && <StatCard label="Active suppliers" value={stats.supplierCount} />}
        {canSeeShipments && <StatCard label="Delayed" value={stats.delayedShipments} />}
        {canSeeUsers && <StatCard label="Users" value={stats.userCount} />}
      </div>

      {canSeeShipments && stats.statusDistribution.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold">Shipments by status</h2>
          <ul className="space-y-2">
            {stats.statusDistribution.map((entry) => {
              const max = stats.statusDistribution[0]?.count || 1;
              return (
                <li key={entry.status} className="flex items-center gap-3 text-sm">
                  <div className="w-40 shrink-0">
                    <StatusBadge
                      label={
                        SHIPMENT_STATUS_LABELS[
                          entry.status as keyof typeof SHIPMENT_STATUS_LABELS
                        ] ?? entry.status
                      }
                      tone={
                        SHIPMENT_STATUS_TONES[
                          entry.status as keyof typeof SHIPMENT_STATUS_TONES
                        ] ?? "neutral"
                      }
                    />
                  </div>
                  <div className="h-2 flex-1 rounded-full bg-gray-100">
                    <div
                      className="h-2 rounded-full bg-blue-500"
                      style={{ width: `${Math.max(4, (entry.count / max) * 100)}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-gray-600">{entry.count}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        {canSeeShipments && (
          <Link
            href="/shipments"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Open shipments
          </Link>
        )}
        {canSeeCustomers && (
          <Link
            href="/customers"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Customers
          </Link>
        )}
        {canSeeSuppliers && (
          <Link
            href="/suppliers"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Suppliers &amp; carriers
          </Link>
        )}
      </div>

      {stats.recentAudit.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold">Recent activity</h2>
          <ul className="divide-y divide-gray-100 text-sm">
            {stats.recentAudit.map((log) => (
              <li key={log.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  <strong>{log.action}</strong> · {log.email}
                </span>
                <span className="text-gray-500">{new Date(log.createdAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-xl border border-blue-100 bg-blue-50 p-5 text-sm text-blue-900">
        <h2 className="mb-2 font-semibold">Security model</h2>
        <p>
          Sessions are server-side with HttpOnly cookies, passwords are hashed with Argon2id,
          every API request re-checks permissions on the server, and business history is never
          hard-deleted.
        </p>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading overview…</p>}>
      <Overview />
    </Suspense>
  );
}
