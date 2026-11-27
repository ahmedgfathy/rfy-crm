import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShipmentDetail } from "@/components/dashboard/shipment-detail";
import { requirePageAuth } from "@/lib/auth";
import { listCustomerOptions } from "@/lib/data/customers";
import { getShipment, listAssigneeOptions } from "@/lib/data/shipments";
import { listSupplierOptions } from "@/lib/data/suppliers";
import { hasPermission } from "@/lib/permissions";

async function ShipmentPageContent({ id }: { id: string }) {
  const auth = await requirePageAuth("shipments.view");
  const result = await getShipment(id);
  if (!result) notFound();

  const [customers, suppliers, users] = await Promise.all([
    hasPermission(auth.permissions, "customers.view")
      ? listCustomerOptions()
      : Promise.resolve([]),
    hasPermission(auth.permissions, "suppliers.view")
      ? listSupplierOptions()
      : Promise.resolve([]),
    hasPermission(auth.permissions, "users.view")
      ? listAssigneeOptions()
      : Promise.resolve([]),
  ]);

  return (
    <ShipmentDetail
      shipment={result.shipment}
      events={result.events}
      customers={customers}
      suppliers={suppliers}
      users={users}
      canUpdate={hasPermission(auth.permissions, "shipments.update")}
      canManageStatus={hasPermission(auth.permissions, "shipments.manage_status")}
      canManageTracking={hasPermission(auth.permissions, "tracking.manage")}
    />
  );
}

export default async function ShipmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading shipment…</p>}>
      <ShipmentPageContent id={id} />
    </Suspense>
  );
}
