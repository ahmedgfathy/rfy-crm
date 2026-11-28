import { FleetHeading } from "@/components/fleet/fleet-tabs";
import { DriversManager } from "@/components/fleet/drivers-manager";
import { requirePageAuth } from "@/lib/auth";
import { listDrivers, listFleetSuppliers } from "@/lib/data/fleet";
import { getLocale } from "@/lib/i18n-server";
import { hasPermission } from "@/lib/permissions";

export default async function DriversPage() {
  const auth = await requirePageAuth("fleet.view");
  const locale = await getLocale();
  const [drivers, suppliers] = await Promise.all([listDrivers(), listFleetSuppliers()]);

  return (
    <div className="space-y-6">
      <FleetHeading locale={locale} active="drivers" />
      <DriversManager
        locale={locale}
        drivers={drivers}
        suppliers={suppliers}
        canManage={hasPermission(auth.permissions, "fleet.manage")}
      />
    </div>
  );
}
