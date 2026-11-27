import "server-only";

import type { AuthContext } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasPermission } from "@/lib/permissions";

/** Data Access Layer for dashboard reads: caller is already authenticated. */
export async function getDashboardStats(auth: AuthContext) {
  const [
    userCount,
    roleCount,
    permissionCount,
    customerCount,
    supplierCount,
    totalShipments,
    pendingShipments,
    inProgressShipments,
    deliveredShipments,
    delayedShipments,
    recentAudit,
    statusGroups,
  ] = await Promise.all([
    db.user.count({ where: { deletedAt: null } }),
    db.role.count(),
    db.permission.count(),
    db.customer.count({ where: { deletedAt: null, status: "ACTIVE" } }),
    db.supplier.count({ where: { deletedAt: null, status: "ACTIVE" } }),
    db.shipment.count({ where: { deletedAt: null } }),
    db.shipment.count({
      where: { deletedAt: null, status: { in: ["DRAFT", "BOOKED"] } },
    }),
    db.shipment.count({
      where: {
        deletedAt: null,
        status: {
          in: [
            "PICKED_UP",
            "IN_TRANSIT",
            "CUSTOMS_CLEARANCE",
            "OUT_FOR_DELIVERY",
          ],
        },
      },
    }),
    db.shipment.count({ where: { deletedAt: null, status: "DELIVERED" } }),
    db.shipment.count({ where: { deletedAt: null, status: "DELAYED" } }),
    hasPermission(auth.permissions, "audit.view")
      ? db.auditLog.findMany({
          take: 8,
          orderBy: { createdAt: "desc" },
          include: { user: { select: { email: true } } },
        })
      : Promise.resolve([]),
    db.shipment.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
  ]);

  const statusDistribution = statusGroups
    .map((group) => ({ status: group.status, count: group._count._all }))
    .sort((a, b) => b.count - a.count);

  return {
    userCount,
    roleCount,
    permissionCount,
    customerCount,
    supplierCount,
    totalShipments,
    pendingShipments,
    inProgressShipments,
    deliveredShipments,
    delayedShipments,
    statusDistribution,
    financeAvailable: false as const,
    recentAudit: recentAudit.map((log) => ({
      id: log.id,
      action: log.action,
      email: log.user?.email ?? "Anonymous",
      createdAt: log.createdAt.toISOString(),
    })),
  };
}
