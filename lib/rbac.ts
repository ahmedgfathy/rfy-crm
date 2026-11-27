import "server-only";

import { db } from "./db";
import {
  isPermissionKey,
  type PermissionKey,
} from "./permissions";

export {
  BUILTIN_ROLES,
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_DESCRIPTIONS,
  PERMISSION_KEYS,
  hasPermission,
  isPermissionKey,
  type BuiltinRole,
  type PermissionKey,
} from "./permissions";

/** All permissions granted by every role assigned to a user (union). */
export async function getUserPermissionKeys(userId: string): Promise<PermissionKey[]> {
  const rows = await db.permission.findMany({
    where: {
      roles: {
        some: { role: { users: { some: { userId } } } },
      },
    },
    select: { key: true },
  });

  return rows
    .map((row) => row.key)
    .filter((key): key is PermissionKey => isPermissionKey(key));
}

export async function getUserRoleNames(userId: string): Promise<string[]> {
  const rows = await db.role.findMany({
    where: { users: { some: { userId } } },
    select: { name: true },
    orderBy: { name: "asc" },
  });

  return rows.map((row) => row.name);
}
