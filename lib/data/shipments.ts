import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import {
  toShipmentDto,
  toShipmentEventDto,
  type ShipmentDto,
  type ShipmentEventDto,
} from "@/lib/dto";
import type { ShipmentStatus, TransportMode } from "@/lib/logistics";

const shipmentListInclude = {
  customer: { select: { name: true } },
  supplier: { select: { name: true } },
  assignedTo: { select: { name: true, email: true } },
  createdBy: { select: { name: true, email: true } },
  _count: { select: { events: true } },
} satisfies Prisma.ShipmentInclude;

export async function listShipments(input: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: ShipmentStatus;
  transportMode?: TransportMode;
  customerId?: string;
  supplierId?: string;
}): Promise<{
  data: ShipmentDto[];
  pagination: { page: number; pageSize: number; total: number };
}> {
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 20;
  const search = input.search?.trim();

  const where = {
    deletedAt: null,
    ...(input.status ? { status: input.status } : {}),
    ...(input.transportMode ? { transportMode: input.transportMode } : {}),
    ...(input.customerId ? { customerId: input.customerId } : {}),
    ...(input.supplierId ? { supplierId: input.supplierId } : {}),
    ...(search
      ? {
          OR: [
            { reference: { contains: search } },
            { cargoDescription: { contains: search } },
            { customer: { name: { contains: search } } },
            { supplier: { name: { contains: search } } },
          ],
        }
      : {}),
  };

  const [total, shipments] = await Promise.all([
    db.shipment.count({ where }),
    db.shipment.findMany({
      where,
      include: shipmentListInclude,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    data: shipments.map(toShipmentDto),
    pagination: { page, pageSize, total },
  };
}

export async function getShipment(id: string): Promise<{
  shipment: ShipmentDto;
  events: ShipmentEventDto[];
} | null> {
  const shipment = await db.shipment.findFirst({
    where: { id, deletedAt: null },
    include: {
      ...shipmentListInclude,
      events: {
        include: { createdBy: { select: { email: true } } },
        orderBy: [{ eventAt: "desc" }, { createdAt: "desc" }],
      },
    },
  });

  if (!shipment) return null;

  const { events, ...rest } = shipment;
  return {
    shipment: toShipmentDto(rest),
    events: events.map(toShipmentEventDto),
  };
}

export async function listAssigneeOptions() {
  return db.user.findMany({
    where: { deletedAt: null, isActive: true },
    select: { id: true, name: true, email: true },
    orderBy: [{ name: "asc" }, { email: "asc" }],
    take: 200,
  });
}

export async function listShipmentOptions() {
  return db.shipment.findMany({
    where: { deletedAt: null },
    select: { id: true, reference: true, status: true, customerId: true },
    orderBy: { createdAt: "desc" },
    take: 500,
  });
}
