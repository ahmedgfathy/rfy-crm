import { UsersManager } from "@/components/dashboard/users-manager";
import { requirePageAuth } from "@/lib/auth";
import { listUsers } from "@/lib/data/users";
import { listRoleOptions } from "@/lib/data/roles";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { hasPermission } from "@/lib/permissions";

export default async function UsersPage() {
  const auth = await requirePageAuth("users.view");
  const locale = await getLocale();
  const [roles, initial] = await Promise.all([listRoleOptions(), listUsers({ page: 1, pageSize: 10 })]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t(locale, "users.title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t(locale, "users.subtitle")}</p>
      </div>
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
