import { Suspense } from "react";
import { AuditTable } from "@/components/dashboard/audit-table";
import { PageHeader } from "@/components/ui/page-header";
import { PageLoading } from "@/components/ui/page-loading";
import { requirePageAuth } from "@/lib/auth";
import { listAuditLogs } from "@/lib/data/audit";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

async function AuditLogsPageContent() {
  await requirePageAuth("audit.view");
  const locale = await getLocale();
  const initial = await listAuditLogs({ page: 1, pageSize: 20 });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, "audit.title")}
        description={t(locale, "audit.subtitle")}
      />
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
    <Suspense fallback={<PageLoading />}>
      <AuditLogsPageContent />
    </Suspense>
  );
}
