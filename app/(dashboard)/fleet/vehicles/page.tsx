import { Suspense } from "react";
import { PageLoading } from "@/components/ui/page-loading";
import { FleetHeading } from "@/components/fleet/fleet-tabs";
import { VehiclesManager } from "@/components/fleet/vehicles-manager";
import { requirePageAuth } from "@/lib/auth";
import { listFleetSuppliers, listVehicles } from "@/lib/data/fleet";
import { getLocale } from "@/lib/i18n-server";
import { hasPermission } from "@/lib/permissions";

async function VehiclesPageContent() {
  const auth = await requirePageAuth("fleet.view");
  const locale = await getLocale();
  const [vehicles, suppliers] = await Promise.all([listVehicles(), listFleetSuppliers()]);

  return (
    <div className="space-y-6">
      <FleetHeading locale={locale} active="vehicles" />
      <VehiclesManager
        locale={locale}
        vehicles={vehicles}
        suppliers={suppliers}
        canManage={hasPermission(auth.permissions, "fleet.manage")}
      />
    </div>
  );
}

export default function VehiclesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <VehiclesPageContent />
    </Suspense>
  );
}
