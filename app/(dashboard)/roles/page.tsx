import { Suspense } from "react";
import { RolesManager } from "@/components/dashboard/roles-manager";
import { PageHeader } from "@/components/ui/page-header";
import { PageLoading } from "@/components/ui/page-loading";
import { requirePageAuth } from "@/lib/auth";
import { listRoles } from "@/lib/data/roles";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { PERMISSION_DESCRIPTIONS, PERMISSION_KEYS, hasPermission } from "@/lib/permissions";

async function RolesPageContent() {
  const auth = await requirePageAuth("roles.view");
  const locale = await getLocale();
  const initialRoles = await listRoles();
  const permissions = PERMISSION_KEYS.map((key) => ({
    key,
    description: PERMISSION_DESCRIPTIONS[key],
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, "roles.title")}
        description={t(locale, "roles.subtitle")}
      />
      <RolesManager
        initialRoles={initialRoles}
        permissions={permissions}
        canCreate={hasPermission(auth.permissions, "roles.create")}
        canUpdate={hasPermission(auth.permissions, "roles.update")}
        canDelete={hasPermission(auth.permissions, "roles.delete")}
      />
    </div>
  );
}

export default function RolesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <RolesPageContent />
    </Suspense>
  );
}
