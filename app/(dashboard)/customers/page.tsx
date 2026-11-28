import { CustomersManager } from "@/components/dashboard/customers-manager";
import { requirePageAuth } from "@/lib/auth";
import { listCustomers } from "@/lib/data/customers";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { hasPermission } from "@/lib/permissions";

export default async function CustomersPage() {
  const auth = await requirePageAuth("customers.view");
  const locale = await getLocale();
  const initial = await listCustomers({ page: 1, pageSize: 20 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t(locale, "customers.title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t(locale, "customers.subtitle")}</p>
      </div>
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
