import { Suspense } from "react";
import { RolesManager } from "@/components/dashboard/roles-manager";
import { requirePageAuth } from "@/lib/auth";
import { listRoles } from "@/lib/data/roles";
import {
  PERMISSION_DESCRIPTIONS,
  PERMISSION_KEYS,
  hasPermission,
} from "@/lib/permissions";

async function RolesPageContent() {
  const auth = await requirePageAuth("roles.view");
  const initialRoles = await listRoles();
  const permissions = PERMISSION_KEYS.map((key) => ({
    key,
    description: PERMISSION_DESCRIPTIONS[key],
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Roles & permissions</h1>
        <p className="mt-1 text-sm text-gray-500">
          Permissions from every assigned role are combined for each user.
        </p>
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

export default function RolesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading roles…</p>}>
      <RolesPageContent />
    </Suspense>
  );
}
