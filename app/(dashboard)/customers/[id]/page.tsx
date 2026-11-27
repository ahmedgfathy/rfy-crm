import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CustomerDetail } from "@/components/dashboard/customer-detail";
import { requirePageAuth } from "@/lib/auth";
import { getCustomer } from "@/lib/data/customers";
import { listShipments } from "@/lib/data/shipments";
import { hasPermission } from "@/lib/permissions";

async function CustomerPageContent({ id }: { id: string }) {
  const auth = await requirePageAuth("customers.view");
  const customer = await getCustomer(id);
  if (!customer) notFound();

  const shipments = await listShipments({ page: 1, pageSize: 10, customerId: id });

  return (
    <CustomerDetail
      customer={customer}
      shipments={shipments.data}
      canUpdate={hasPermission(auth.permissions, "customers.update")}
      canDelete={hasPermission(auth.permissions, "customers.delete")}
    />
  );
}

export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading customer…</p>}>
      <CustomerPageContent id={id} />
    </Suspense>
  );
}
