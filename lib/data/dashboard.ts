import "server-only";

import type { AuthContext } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasPermission } from "@/lib/permissions";

/** Data Access Layer for dashboard reads: caller is already authenticated. */
export async function getDashboardStats(auth: AuthContext) {
  const [userCount, roleCount, permissionCount, recentAudit] = await Promise.all([
    db.user.count(),
    db.role.count(),
    db.permission.count(),
    hasPermission(auth.permissions, "audit.view")
      ? db.auditLog.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          include: { user: { select: { email: true } } },
        })
      : Promise.resolve([]),
  ]);

  return {
    userCount,
    roleCount,
    permissionCount,
    recentAudit: recentAudit.map((log) => ({
      id: log.id,
      action: log.action,
      email: log.user?.email ?? "Anonymous",
      createdAt: log.createdAt.toISOString(),
    })),
  };
}
