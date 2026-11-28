import { Suspense } from "react";
import { FleetManager } from "@/components/dashboard/fleet-manager";
import { requirePageAuth } from "@/lib/auth";
import { listDrivers, listFleetSuppliers, listVehicles, listWarehouses } from "@/lib/data/fleet";
import { hasPermission } from "@/lib/permissions";

async function FleetContent() {
  const auth = await requirePageAuth("fleet.view");
  const [vehicles, drivers, warehouses, suppliers] = await Promise.all([
    listVehicles(),
    listDrivers(),
    listWarehouses(),
    listFleetSuppliers(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Fleet, drivers &amp; warehouses</h1>
        <p className="mt-1 text-sm text-gray-500">
          Assignable vehicles and drivers with licence validity, plus storage locations for handling.
        </p>
      </div>
      <FleetManager
        vehicles={vehicles}
        drivers={drivers}
        warehouses={warehouses}
        suppliers={suppliers}
        canManageFleet={hasPermission(auth.permissions, "fleet.manage")}
        canManageWarehouse={hasPermission(auth.permissions, "warehouse.manage")}
      />
    </div>
  );
}

export default function FleetPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading fleet…</p>}>
      <FleetContent />
    </Suspense>
  );
}
