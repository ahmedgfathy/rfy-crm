import "server-only";

import { HttpError } from "./api";
import { db } from "./db";

export async function assertValidRoleIds(roleIds: readonly string[]) {
  const uniqueIds = [...new Set(roleIds)];
  if (uniqueIds.length === 0) return [];

  const roles = await db.role.findMany({
    where: { id: { in: uniqueIds } },
    select: { id: true, name: true },
  });

  if (roles.length !== uniqueIds.length) {
    throw new HttpError(400, "INVALID_ROLE", "One or more roles do not exist.");
  }

  return roles;
}

/** Never let an operation remove the last active ADMIN account. */
export async function assertNotLastActiveAdmin(userId: string) {
  const targetIsActiveAdmin = await db.user.count({
    where: {
      id: userId,
      isActive: true,
      roles: { some: { role: { name: "ADMIN" } } },
    },
  });

  if (targetIsActiveAdmin === 0) return;

  const activeAdmins = await db.user.count({
    where: {
      isActive: true,
      deletedAt: null,
      roles: { some: { role: { name: "ADMIN" } } },
    },
  });

  if (activeAdmins <= 1) {
    throw new HttpError(
      409,
      "LAST_ADMIN",
      "At least one active administrator must remain.",
    );
  }
}
