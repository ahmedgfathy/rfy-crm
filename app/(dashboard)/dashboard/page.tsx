import { Suspense } from "react";
import Link from "next/link";
import { requirePageAuth } from "@/lib/auth";
import { getDashboardStats } from "@/lib/data/dashboard";
import { t, shipmentStatusLabel } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { SHIPMENT_STATUS_TONES } from "@/lib/logistics";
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
  const locale = await getLocale();
  const stats = await getDashboardStats();
  const firstName = auth.user.name?.split(" ")[0] || auth.user.email;
  const canSeeCustomers = hasPermission(auth.permissions, "customers.view");
  const canSeeSuppliers = hasPermission(auth.permissions, "suppliers.view");
  const canSeeShipments = hasPermission(auth.permissions, "shipments.view");
  const canSeeUsers = hasPermission(auth.permissions, "users.view");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">{t(locale, "dashboard.title")}</h1>
        <p className="mt-1 text-sm text-gray-500">
          {t(locale, "dashboard.signedInAs")} {firstName} · {t(locale, "dashboard.roles")}:{" "}
          {auth.roles.join(", ") || "—"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {canSeeShipments && (
          <>
            <StatCard
              label={t(locale, "dashboard.activeShipments")}
              value={stats.totalShipments}
            />
            <StatCard
              label={t(locale, "dashboard.awaitingAction")}
              value={stats.pendingShipments}
              hint={t(locale, "dashboard.draftOrBooked")}
            />
            <StatCard
              label={t(locale, "dashboard.inProgress")}
              value={stats.inProgressShipments}
            />
            <StatCard label={t(locale, "dashboard.delivered")} value={stats.deliveredShipments} />
          </>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {canSeeCustomers && (
          <StatCard label={t(locale, "dashboard.activeCustomers")} value={stats.customerCount} />
        )}
        {canSeeSuppliers && (
          <StatCard label={t(locale, "dashboard.activeSuppliers")} value={stats.supplierCount} />
        )}
        {canSeeShipments && (
          <StatCard label={t(locale, "dashboard.delayed")} value={stats.delayedShipments} />
        )}
        {canSeeUsers && <StatCard label={t(locale, "dashboard.users")} value={stats.userCount} />}
      </div>

      {canSeeShipments && stats.statusDistribution.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold">
            {t(locale, "dashboard.shipmentsByStatus")}
          </h2>
          <ul className="space-y-2">
            {stats.statusDistribution.map((entry) => {
              const max = stats.statusDistribution[0]?.count || 1;
              return (
                <li key={entry.status} className="flex items-center gap-3 text-sm">
                  <div className="w-40 shrink-0">
                    <StatusBadge
                      label={shipmentStatusLabel(locale, entry.status)}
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
            {t(locale, "dashboard.openShipments")}
          </Link>
        )}
        {canSeeCustomers && (
          <Link
            href="/customers"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            {t(locale, "nav.customers")}
          </Link>
        )}
        {canSeeSuppliers && (
          <Link
            href="/suppliers"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            {t(locale, "dashboard.suppliersCarriers")}
          </Link>
        )}
      </div>

    </div>
  );
}

export default function DashboardPage() {
  return (
          <Suspense fallback={<p className="text-sm text-gray-500">…</p>}>
        <Overview />
    </Suspense>
  );
}
