import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import {
  BOOKING_TO_FREIGHT_STATUS,
  type FinanceStatus,
  type TransportStatus,
} from "./logistics";
import {
  aggregateFreightStatus,
  aggregateTransportStatus,
  aggregateWarehouseStatus,
  checkShipmentDocuments,
  computeFinanceStatus,
  type CostLike,
  type DocumentLike,
} from "./workflow";

export type Tx = Prisma.TransactionClient;

type EventInput = {
  shipmentId: string;
  category?: string;
  status?: string | null;
  description: string;
  location?: string | null;
  referenceType?: string | null;
  referenceId?: string | null;
  isCustomerVisible?: boolean;
  source?: string;
  createdById?: string | null;
  eventAt?: Date;
};

const ACTIVE_TRANSPORT_STATUSES = [
  "NOT_STARTED",
  "PENDING_ASSIGNMENT",
  "ASSIGNED",
  "DISPATCHED",
  "PICKED_UP",
  "IN_TRANSIT",
  "ARRIVED",
  "DELAYED",
  "ON_HOLD",
  "FAILED_DELIVERY",
  "CARGO_DAMAGED",
];

/**
 * Every operational change appends to the shipment timeline so the unified
 * timeline and the per-domain history never drift apart.
 */
export async function appendShipmentEvent(tx: Tx, input: EventInput) {
  await tx.shipmentEvent.create({
    data: {
      shipmentId: input.shipmentId,
      category: input.category ?? "GENERAL",
      status: input.status ?? null,
      description: input.description,
      location: input.location ?? null,
      referenceType: input.referenceType ?? null,
      referenceId: input.referenceId ?? null,
      isCustomerVisible: input.isCustomerVisible ?? false,
      source: input.source ?? "MANUAL",
      createdById: input.createdById ?? null,
      eventAt: input.eventAt ?? new Date(),
    },
  });
}

/**
 * Recomputes every independent shipment status dimension from its sub-records.
 * This is the only place a dimension is written, so a vessel arrival cannot
 * silently mark customs or transport as done.
 */
export async function refreshShipmentDimensions(tx: Tx, shipmentId: string) {
  const shipment = await tx.shipment.findUnique({
    where: { id: shipmentId },
    include: {
      freightBooking: { select: { status: true } },
      customsCase: { select: { status: true } },
      transportOrders: { where: { deletedAt: null }, select: { status: true } },
      documents: { where: { deletedAt: null }, select: { type: true, validationStatus: true, expiryDate: true } },
      costs: { where: { deletedAt: null }, select: { amountMinor: true, fxRate: true, isEstimate: true, paymentStatus: true } },
      invoices: { where: { deletedAt: null }, select: { status: true, dueDate: true, totalMinor: true, paidMinor: true } },
      warehouseMovements: { select: { type: true } },
      customer: { select: { name: true } },
    },
  });

  if (!shipment) return null;

  const requirements = shipment.commodityCategory
    ? await tx.regulatoryRequirement.findMany({
        where: {
          commodityCategory: shipment.commodityCategory,
          direction: shipment.direction,
          isActive: true,
        },
        select: {
          commodityCategory: true,
          direction: true,
          documentType: true,
          isMandatory: true,
        },
      })
    : [];

  const documents = shipment.documents as DocumentLike[];
  const documentCheck = checkShipmentDocuments({
    direction: shipment.direction,
    transportMode: shipment.transportMode,
    shipmentType: shipment.shipmentType,
    commodityCategory: shipment.commodityCategory,
    requirements,
    documents,
  });

  const costs = shipment.costs as CostLike[];
  const financeStatus: FinanceStatus = computeFinanceStatus({
    costs,
    invoices: shipment.invoices,
  });

  const freightStatus = aggregateFreightStatus(
    shipment.freightBooking?.status,
    BOOKING_TO_FREIGHT_STATUS,
  );
  const customsStatus = shipment.customsCase?.status ?? "NOT_STARTED";
  const transportStatus: TransportStatus = aggregateTransportStatus(
    shipment.transportOrders.map((order) => order.status),
  );
  const warehouseStatus = aggregateWarehouseStatus(shipment.warehouseMovements);

  await tx.shipment.update({
    where: { id: shipmentId },
    data: {
      freightStatus,
      customsStatus,
      transportStatus,
      warehouseStatus,
      documentStatus: documentCheck.status,
      financeStatus,
    },
  });

  return {
    freightStatus,
    customsStatus,
    transportStatus,
    warehouseStatus,
    documentStatus: documentCheck.status,
    financeStatus,
    missingDocuments: documentCheck.missing,
    invalidDocuments: documentCheck.invalid,
  };
}

export async function countOpenFinanceRecords(tx: Tx, shipmentId: string) {
  const [openCosts, draftInvoices, openInvoices, openTransportOrders] =
    await Promise.all([
      tx.shipmentCost.count({
        where: {
          shipmentId,
          deletedAt: null,
          isEstimate: false,
          paymentStatus: { notIn: ["PAID", "DISPUTED"] },
        },
      }),
      tx.shipmentInvoice.count({
        where: { shipmentId, deletedAt: null, status: "DRAFT" },
      }),
      tx.shipmentInvoice.count({
        where: {
          shipmentId,
          deletedAt: null,
          status: { in: ["ISSUED", "PARTIALLY_PAID"] },
        },
      }),
      tx.transportOrder.count({
        where: {
          shipmentId,
          deletedAt: null,
          status: { in: ACTIVE_TRANSPORT_STATUSES },
        },
      }),
    ]);

  return { openCosts, draftInvoices, openInvoices, openTransportOrders };
}

/** Used by the API layer outside a transaction. */
export async function refreshShipmentDimensionsNow(shipmentId: string) {
  return db.$transaction((tx) => refreshShipmentDimensions(tx, shipmentId));
}
