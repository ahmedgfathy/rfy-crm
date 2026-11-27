import { Suspense } from "react";
import { UsersManager } from "@/components/dashboard/users-manager";
import { requirePageAuth } from "@/lib/auth";
import { listUsers } from "@/lib/data/users";
import { listRoleOptions } from "@/lib/data/roles";
import { hasPermission } from "@/lib/permissions";

async function UsersPageContent() {
  const auth = await requirePageAuth("users.view");
  const [roles, initial] = await Promise.all([listRoleOptions(), listUsers({ page: 1, pageSize: 10 })]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Users</h1>
        <p className="mt-1 text-sm text-gray-500">Manage accounts and role assignments.</p>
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

export default function UsersPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading users…</p>}>
      <UsersPageContent />
    </Suspense>
  );
}
