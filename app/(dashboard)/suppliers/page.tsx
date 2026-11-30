import { Suspense } from "react";
import { SuppliersManager } from "@/components/dashboard/suppliers-manager";
import { PageHeader } from "@/components/ui/page-header";
import { PageLoading } from "@/components/ui/page-loading";
import { requirePageAuth } from "@/lib/auth";
import { listSuppliers } from "@/lib/data/suppliers";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { hasPermission } from "@/lib/permissions";

async function SuppliersPageContent() {
  const auth = await requirePageAuth("suppliers.view");
  const locale = await getLocale();
  const initial = await listSuppliers({ page: 1, pageSize: 20 });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, "suppliers.title")}
        description={t(locale, "suppliers.subtitle")}
      />
      <SuppliersManager
        initialSuppliers={initial.data}
        initialTotal={initial.pagination.total}
        initialPage={initial.pagination.page}
        canCreate={hasPermission(auth.permissions, "suppliers.create")}
        canUpdate={hasPermission(auth.permissions, "suppliers.update")}
        canDelete={hasPermission(auth.permissions, "suppliers.delete")}
      />
    </div>
  );
}

export default function SuppliersPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <SuppliersPageContent />
    </Suspense>
  );
}
