import { AuditTable } from "@/components/dashboard/audit-table";
import { requirePageAuth } from "@/lib/auth";
import { listAuditLogs } from "@/lib/data/audit";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export default async function AuditLogsPage() {
  await requirePageAuth("audit.view");
  const locale = await getLocale();
  const initial = await listAuditLogs({ page: 1, pageSize: 20 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t(locale, "audit.title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t(locale, "audit.subtitle")}</p>
      </div>
      <AuditTable
        initialLogs={initial.data}
        initialTotal={initial.pagination.total}
        initialPage={initial.pagination.page}
      />
    </div>
  );
}
