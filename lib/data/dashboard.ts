import "server-only";

import { db } from "@/lib/db";

/** Data Access Layer for dashboard reads: caller is already authenticated. */
export async function getDashboardStats() {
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
  };
}
