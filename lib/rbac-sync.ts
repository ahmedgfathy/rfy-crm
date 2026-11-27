import type { PrismaClient } from "@/generated/prisma/client";
import {
  BUILTIN_ROLES,
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_DESCRIPTIONS,
  PERMISSION_KEYS,
  type BuiltinRole,
} from "./permissions";

export const ROLE_DESCRIPTIONS: Record<BuiltinRole, string> = {
  ADMIN: "Full access to every RFY module and administrative function",
  MANAGER: "Operational access to customers, suppliers, shipments, tracking and documents",
  USER: "Read-only operational access and own profile",
};

/**
 * Idempotently installs the permission catalog and resets built-in role
 * permissions to their documented defaults. Custom roles are never touched.
 */
export async function syncPermissionsAndBuiltinRoles(db: PrismaClient) {
  const permissionIds = new Map<string, string>();

  for (const key of PERMISSION_KEYS) {
    const permission = await db.permission.upsert({
      where: { key },
      update: { description: PERMISSION_DESCRIPTIONS[key] },
      create: { key, description: PERMISSION_DESCRIPTIONS[key] },
    });
    permissionIds.set(key, permission.id);
  }

  for (const name of BUILTIN_ROLES) {
    const role = await db.role.upsert({
      where: { name },
      update: { isSystem: true, description: ROLE_DESCRIPTIONS[name] },
      create: { name, isSystem: true, description: ROLE_DESCRIPTIONS[name] },
    });

    await db.rolePermission.deleteMany({ where: { roleId: role.id } });
    await db.rolePermission.createMany({
      data: DEFAULT_ROLE_PERMISSIONS[name].map((key) => ({
        roleId: role.id,
        permissionId: permissionIds.get(key)!,
      })),
    });
  }

  return { permissionCount: PERMISSION_KEYS.length, roles: [...BUILTIN_ROLES] };
}
