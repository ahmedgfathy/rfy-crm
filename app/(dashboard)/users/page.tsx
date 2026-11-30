import { Suspense } from "react";
import { UsersManager } from "@/components/dashboard/users-manager";
import { PageHeader } from "@/components/ui/page-header";
import { PageLoading } from "@/components/ui/page-loading";
import { requirePageAuth } from "@/lib/auth";
import { listUsers } from "@/lib/data/users";
import { listRoleOptions } from "@/lib/data/roles";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { hasPermission } from "@/lib/permissions";

async function UsersPageContent() {
  const auth = await requirePageAuth("users.view");
  const locale = await getLocale();
  const [roles, initial] = await Promise.all([listRoleOptions(), listUsers({ page: 1, pageSize: 10 })]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, "users.title")}
        description={t(locale, "users.subtitle")}
      />
      <UsersManager
        initialUsers={initial.data}
        initialTotal={initial.pagination.total}
        initialPage={initial.pagination.page}
        roles={roles}
        canCreate={hasPermission(auth.permissions, "users.create")}
        canUpdate={hasPermission(auth.permissions, "users.update")}
        canDelete={hasPermission(auth.permissions, "users.delete")}
        canAssignRoles={hasPermission(auth.permissions, "roles.update")}
        currentUserId={auth.user.id}
      />
    </div>
  );
}

export default function UsersPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <UsersPageContent />
    </Suspense>
  );
}
