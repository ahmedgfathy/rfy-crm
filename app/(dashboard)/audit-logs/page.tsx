import { Suspense } from "react";
import { AuditTable } from "@/components/dashboard/audit-table";
import { requirePageAuth } from "@/lib/auth";
import { listAuditLogs } from "@/lib/data/audit";

async function AuditPageContent() {
  await requirePageAuth("audit.view");
  const initial = await listAuditLogs({ page: 1, pageSize: 20 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Audit logs</h1>
        <p className="mt-1 text-sm text-gray-500">
          Append-only record of sign-ins and administrative changes.
        </p>
      </div>
      <AuditTable
        initialLogs={initial.data}
        initialTotal={initial.pagination.total}
        initialPage={initial.pagination.page}
      />
    </div>
  );
}

export default function AuditLogsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading audit logs…</p>}>
      <AuditPageContent />
    </Suspense>
  );
}
