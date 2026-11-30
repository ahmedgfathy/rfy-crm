import { Suspense } from "react";
import { PageLoading } from "@/components/ui/page-loading";
import { FleetHeading } from "@/components/fleet/fleet-tabs";
import { WarehousesManager } from "@/components/fleet/warehouses-manager";
import { requirePageAuth } from "@/lib/auth";
import { listWarehouses } from "@/lib/data/fleet";
import { getLocale } from "@/lib/i18n-server";
import { hasPermission } from "@/lib/permissions";

async function WarehousesPageContent() {
  const auth = await requirePageAuth("fleet.view");
  const locale = await getLocale();
  const warehouses = await listWarehouses();

  return (
    <div className="space-y-6">
      <FleetHeading locale={locale} active="warehouses" />
      <WarehousesManager
        locale={locale}
        warehouses={warehouses}
        canManage={hasPermission(auth.permissions, "warehouse.manage")}
      />
    </div>
  );
}

export default function WarehousesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <WarehousesPageContent />
    </Suspense>
  );
}
