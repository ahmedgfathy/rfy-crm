import "server-only";

import { db } from "@/lib/db";
import { toRoleDto, type RoleDto } from "@/lib/dto";

export async function listRoles(): Promise<RoleDto[]> {
  const roles = await db.role.findMany({
    include: {
      permissions: { include: { permission: { select: { key: true } } } },
      _count: { select: { users: true } },
    },
    orderBy: { name: "asc" },
  });

  return roles.map(toRoleDto);
}

export async function listRoleOptions() {
  return db.role.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
}
