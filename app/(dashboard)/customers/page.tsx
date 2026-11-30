import { Suspense } from "react";
import { CustomersManager } from "@/components/dashboard/customers-manager";
import { PageHeader } from "@/components/ui/page-header";
import { PageLoading } from "@/components/ui/page-loading";
import { requirePageAuth } from "@/lib/auth";
import { listCustomers } from "@/lib/data/customers";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { hasPermission } from "@/lib/permissions";

async function CustomersPageContent() {
  const auth = await requirePageAuth("customers.view");
  const locale = await getLocale();
  const initial = await listCustomers({ page: 1, pageSize: 20 });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, "customers.title")}
        description={t(locale, "customers.subtitle")}
      />
      <CustomersManager
        initialCustomers={initial.data}
        initialTotal={initial.pagination.total}
        initialPage={initial.pagination.page}
        canCreate={hasPermission(auth.permissions, "customers.create")}
        canUpdate={hasPermission(auth.permissions, "customers.update")}
        canDelete={hasPermission(auth.permissions, "customers.delete")}
      />
    </div>
  );
}

export default function CustomersPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <CustomersPageContent />
    </Suspense>
  );
}
