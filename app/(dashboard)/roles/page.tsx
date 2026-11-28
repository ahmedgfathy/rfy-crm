import { RolesManager } from "@/components/dashboard/roles-manager";
import { requirePageAuth } from "@/lib/auth";
import { listRoles } from "@/lib/data/roles";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { PERMISSION_DESCRIPTIONS, PERMISSION_KEYS, hasPermission } from "@/lib/permissions";

export default async function RolesPage() {
  const auth = await requirePageAuth("roles.view");
  const locale = await getLocale();
  const initialRoles = await listRoles();
  const permissions = PERMISSION_KEYS.map((key) => ({
    key,
    description: PERMISSION_DESCRIPTIONS[key],
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t(locale, "roles.title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t(locale, "roles.subtitle")}</p>
      </div>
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
