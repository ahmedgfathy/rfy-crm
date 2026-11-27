import { Suspense } from "react";
import { SuppliersManager } from "@/components/dashboard/suppliers-manager";
import { requirePageAuth } from "@/lib/auth";
import { listSuppliers } from "@/lib/data/suppliers";
import { hasPermission } from "@/lib/permissions";

async function SuppliersPageContent() {
  const auth = await requirePageAuth("suppliers.view");
  const initial = await listSuppliers({ page: 1, pageSize: 20 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Suppliers &amp; carriers</h1>
        <p className="mt-1 text-sm text-gray-500">
          Suppliers, carriers, freight forwarders and customs brokers used by your shipments.
        </p>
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

export default function SuppliersPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading suppliers…</p>}>
      <SuppliersPageContent />
    </Suspense>
  );
}
