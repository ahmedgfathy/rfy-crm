import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SupplierDetail } from "@/components/dashboard/supplier-detail";
import { PageLoading } from "@/components/ui/page-loading";
import { requirePageAuth } from "@/lib/auth";
import { listShipments } from "@/lib/data/shipments";
import { getSupplier } from "@/lib/data/suppliers";
import { hasPermission } from "@/lib/permissions";

async function SupplierPageContent({ id }: { id: string }) {
  const auth = await requirePageAuth("suppliers.view");
  const supplier = await getSupplier(id);
  if (!supplier) notFound();

  const shipments = await listShipments({ page: 1, pageSize: 10, supplierId: id });

  return (
    <SupplierDetail
      supplier={supplier}
      shipments={shipments.data}
      canUpdate={hasPermission(auth.permissions, "suppliers.update")}
      canDelete={hasPermission(auth.permissions, "suppliers.delete")}
    />
  );
}

export default async function SupplierPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<PageLoading />}>
      <SupplierPageContent id={id} />
    </Suspense>
  );
}
