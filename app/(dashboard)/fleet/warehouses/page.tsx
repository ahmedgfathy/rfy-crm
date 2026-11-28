import { FleetHeading } from "@/components/fleet/fleet-tabs";
import { WarehousesManager } from "@/components/fleet/warehouses-manager";
import { requirePageAuth } from "@/lib/auth";
import { listWarehouses } from "@/lib/data/fleet";
import { getLocale } from "@/lib/i18n-server";
import { hasPermission } from "@/lib/permissions";

export default async function WarehousesPage() {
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
