import { Suspense } from "react";
import { ShipmentsManager } from "@/components/dashboard/shipments-manager";
import { PageHeader } from "@/components/ui/page-header";
import { PageLoading } from "@/components/ui/page-loading";
import { requirePageAuth } from "@/lib/auth";
import { listCustomerOptions } from "@/lib/data/customers";
import {
  listAssigneeOptions,
  listShipments,
} from "@/lib/data/shipments";
import { listSupplierOptions } from "@/lib/data/suppliers";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { hasPermission } from "@/lib/permissions";

async function ShipmentsPageContent() {
  const auth = await requirePageAuth("shipments.view");
  const locale = await getLocale();
  const [initial, customers, suppliers, users] = await Promise.all([
    listShipments({ page: 1, pageSize: 20 }),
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
    <div className="space-y-6">
      <PageHeader
        title={t(locale, "shipments.title")}
        description={t(locale, "shipments.subtitle")}
      />
      <ShipmentsManager
        initialShipments={initial.data}
        initialTotal={initial.pagination.total}
        initialPage={initial.pagination.page}
        customers={customers}
        suppliers={suppliers}
        users={users}
        locale={locale}
        canCreate={hasPermission(auth.permissions, "shipments.create")}
        canUpdate={hasPermission(auth.permissions, "shipments.update")}
        canDelete={hasPermission(auth.permissions, "shipments.delete")}
      />
    </div>
  );
}

export default function ShipmentsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ShipmentsPageContent />
    </Suspense>
  );
}
