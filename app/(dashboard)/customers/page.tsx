import { Suspense } from "react";
import { CustomersManager } from "@/components/dashboard/customers-manager";
import { requirePageAuth } from "@/lib/auth";
import { listCustomers } from "@/lib/data/customers";
import { hasPermission } from "@/lib/permissions";

async function CustomersPageContent() {
  const auth = await requirePageAuth("customers.view");
  const initial = await listCustomers({ page: 1, pageSize: 20 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Customers</h1>
        <p className="mt-1 text-sm text-gray-500">
          Companies and individuals you ship for, with contacts, addresses and shipment history.
        </p>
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

export default function CustomersPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading customers…</p>}>
      <CustomersPageContent />
    </Suspense>
  );
}
