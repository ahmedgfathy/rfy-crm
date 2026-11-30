import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShipmentWorkspace } from "@/components/shipments/shipment-workspace";
import { PageLoading } from "@/components/ui/page-loading";
import { requirePageAuth } from "@/lib/auth";
import { listCustomerOptions } from "@/lib/data/customers";
import { getShipment, listAssigneeOptions } from "@/lib/data/shipments";
import { getShipmentWorkspace } from "@/lib/data/shipment-workspace";
import { listSupplierOptions } from "@/lib/data/suppliers";
import { getLocale } from "@/lib/i18n-server";
import { hasPermission } from "@/lib/permissions";

async function ShipmentPageContent({ id }: { id: string }) {
  const auth = await requirePageAuth("shipments.view");
  const [result, workspace] = await Promise.all([
    getShipment(id),
    getShipmentWorkspace(id),
  ]);
  if (!result || !workspace) notFound();

  const locale = await getLocale();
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
    <ShipmentWorkspace
      shipment={result.shipment}
      workspace={workspace}
      customers={customers}
      suppliers={suppliers}
      users={users}
      locale={locale}
      permissions={{
        updateShipment: hasPermission(auth.permissions, "shipments.update"),
        manageStatus: hasPermission(auth.permissions, "shipments.manage_status"),
        manageFreight: hasPermission(auth.permissions, "freight.manage"),
        manageCustoms: hasPermission(auth.permissions, "customs.manage"),
        manageTransport: hasPermission(auth.permissions, "transport.manage"),
        manageFleet: hasPermission(auth.permissions, "fleet.manage"),
        manageDocuments: hasPermission(auth.permissions, "documents.upload"),
        deleteDocuments: hasPermission(auth.permissions, "documents.delete"),
        manageFinance: hasPermission(auth.permissions, "finance.manage"),
        manageWarehouse: hasPermission(auth.permissions, "warehouse.manage"),
        viewFleet: hasPermission(auth.permissions, "fleet.view"),
      }}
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
    <Suspense fallback={<PageLoading />}>
      <ShipmentPageContent id={id} />
    </Suspense>
  );
}
