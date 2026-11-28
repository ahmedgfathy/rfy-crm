import "server-only";

import { db } from "@/lib/db";

export async function listVehicles() {
  return db.vehicle.findMany({
    where: { deletedAt: null },
    include: { supplier: { select: { name: true } } },
    orderBy: { plateNumber: "asc" },
    take: 200,
  });
}

export async function listDrivers() {
  return db.driver.findMany({
    where: { deletedAt: null },
    include: { supplier: { select: { name: true } } },
    orderBy: { name: "asc" },
    take: 200,
  });
}

export async function listWarehouses() {
  return db.warehouse.findMany({
    orderBy: { name: "asc" },
    take: 100,
  });
}

export async function listFleetSuppliers() {
  return db.supplier.findMany({
    where: { deletedAt: null, status: "ACTIVE" },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
    take: 300,
  });
}
