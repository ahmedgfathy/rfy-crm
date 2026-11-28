import { SuppliersManager } from "@/components/dashboard/suppliers-manager";
import { requirePageAuth } from "@/lib/auth";
import { listSuppliers } from "@/lib/data/suppliers";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { hasPermission } from "@/lib/permissions";

export default async function SuppliersPage() {
  const auth = await requirePageAuth("suppliers.view");
  const locale = await getLocale();
  const initial = await listSuppliers({ page: 1, pageSize: 20 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t(locale, "suppliers.title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t(locale, "suppliers.subtitle")}</p>
      </div>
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
