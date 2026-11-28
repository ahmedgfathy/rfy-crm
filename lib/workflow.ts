/**
 * Pure workflow aggregation and business rules shared by the server routes.
 * No database access here so the rules can be unit tested directly.
 */

import {
  CUSTOMS_STATUSES,
  DOCUMENT_TYPES,
  FINANCE_STATUSES,
  FREIGHT_BOOKING_STATUSES,
  FREIGHT_STATUSES,
  TRANSPORT_STATUSES,
  baselineDocumentTypes,
  type DocumentStatus,
  type FinanceStatus,
  type FreightStatus,
  type TransportStatus,
} from "./logistics";

export function canTransition<T extends string>(
  table: Record<T, readonly T[]>,
  from: string,
  to: T,
): boolean {
  if (!(from in table)) return false;
  return (table[from as T] as readonly string[]).includes(to);
}

export type StatusAggregateInput = {
  statuses: readonly string[];
  fallback: string;
};

const TRANSPORT_RANK: Record<string, number> = {
  NOT_STARTED: 0,
  PENDING_ASSIGNMENT: 1,
  ASSIGNED: 2,
  DISPATCHED: 3,
  PICKED_UP: 4,
  IN_TRANSIT: 5,
  ARRIVED: 6,
  DELIVERED: 7,
  COMPLETED: 8,
};

const TRANSPORT_EXCEPTIONS = new Set([
  "DELAYED",
  "ON_HOLD",
  "FAILED_DELIVERY",
  "CARGO_DAMAGED",
]);

/**
 * A shipment's transport dimension is derived from all of its transport orders:
 * the most advanced active order wins, exceptions surface while nothing has
 * been delivered, and a fully cancelled set reads as cancelled.
 */
export function aggregateTransportStatus(statuses: readonly string[]): TransportStatus {
  const active = statuses.filter((status) => TRANSPORT_STATUSES.includes(status as TransportStatus));
  if (active.length === 0) return "NOT_STARTED";
  if (active.every((status) => status === "CANCELLED")) return "CANCELLED";

  const delivered = active.some(
    (status) => status === "DELIVERED" || status === "COMPLETED",
  );
  if (!delivered) {
    const exception = active.find((status) => TRANSPORT_EXCEPTIONS.has(status));
    if (exception) return exception as TransportStatus;
  }

  let best: TransportStatus = "NOT_STARTED";
  for (const status of active) {
    if (status === "CANCELLED") continue;
    if ((TRANSPORT_RANK[status] ?? 0) > (TRANSPORT_RANK[best] ?? 0)) {
      best = status as TransportStatus;
    }
  }
  return best;
}

export function aggregateFreightStatus(
  bookingStatus: string | null | undefined,
  map: Record<string, FreightStatus>,
): FreightStatus {
  if (!bookingStatus) return "NOT_STARTED";
  if (!FREIGHT_BOOKING_STATUSES.includes(bookingStatus as never)) return "NOT_STARTED";
  return map[bookingStatus] ?? "NOT_STARTED";
}

export function aggregateWarehouseStatus(
  movements: Array<{ type: string }>,
): string {
  if (movements.length === 0) return "NOT_STARTED";
  if (movements.some((movement) => movement.type === "ISSUE")) return "RELEASED";
  if (movements.some((movement) => movement.type === "HANDLING")) return "HANDLING";
  if (movements.some((movement) => movement.type === "RECEIPT")) return "RECEIVED";
  return "NOT_STARTED";
}

export type DocumentLike = {
  type: string;
  validationStatus: string;
  expiryDate?: Date | string | null;
};

export type RequirementLike = {
  commodityCategory: string;
  direction: string;
  documentType: string;
  isMandatory: boolean;
};

export type DocumentCheck = {
  status: DocumentStatus;
  required: string[];
  missing: string[];
  invalid: string[];
  waived: string[];
};

/**
 * Document completeness for a shipment. Baseline trade documents come from the
 * direction and transport mode; additional mandatory documents come from the
 * configurable regulatory requirement table.
 */
export function checkShipmentDocuments(input: {
  direction: string;
  transportMode: string;
  shipmentType: string;
  commodityCategory?: string | null;
  requirements: RequirementLike[];
  documents: DocumentLike[];
  now?: Date;
}): DocumentCheck {
  const now = input.now ?? new Date();
  const required = new Set<string>(
    baselineDocumentTypes({
      direction: input.direction,
      transportMode: input.transportMode,
      shipmentType: input.shipmentType,
    }),
  );

  for (const requirement of input.requirements) {
    if (!requirement.isMandatory) continue;
    if (requirement.direction !== input.direction) continue;
    if (
      !input.commodityCategory ||
      requirement.commodityCategory !== input.commodityCategory
    ) {
      continue;
    }
    required.add(requirement.documentType);
  }

  const present = new Map<string, DocumentLike>();
  for (const document of input.documents) {
    const existing = present.get(document.type);
    if (!existing || rankDocument(document) > rankDocument(existing)) {
      present.set(document.type, document);
    }
  }

  const missing: string[] = [];
  const invalid: string[] = [];
  const waived: string[] = [];

  for (const type of required) {
    const document = present.get(type);
    if (!document) {
      missing.push(type);
      continue;
    }
    if (document.validationStatus === "WAIVED") {
      waived.push(type);
      continue;
    }
    const expired =
      document.expiryDate != null && new Date(document.expiryDate).getTime() < now.getTime();
    if (expired || document.validationStatus === "EXPIRED") {
      invalid.push(type);
      continue;
    }
    if (document.validationStatus !== "VALID") {
      invalid.push(type);
    }
  }

  if (missing.length === 0 && invalid.length === 0) {
    return {
      status: waived.length > 0 ? "WAIVED" : "COMPLETE",
      required: [...required],
      missing,
      invalid,
      waived,
    };
  }

  return {
    status: input.documents.length === 0 ? "PENDING" : "INCOMPLETE",
    required: [...required],
    missing,
    invalid,
    waived,
  };
}

export function rankDocument(document: DocumentLike): number {
  switch (document.validationStatus) {
    case "VALID":
      return 4;
    case "PENDING":
      return 3;
    case "REJECTED":
      return 2;
    case "EXPIRED":
      return 1;
    case "WAIVED":
      return 0;
    default:
      return 0;
  }
}

export type CostLike = {
  amountMinor: number;
  fxRate: number;
  isEstimate: boolean;
  paymentStatus: string;
};

export type InvoiceLike = {
  status: string;
  dueDate?: Date | string | null;
  totalMinor: number;
  paidMinor: number;
};

export function toEgpMinor(amountMinor: number, fxRate: number): number {
  return Math.round(amountMinor * (Number.isFinite(fxRate) && fxRate > 0 ? fxRate : 1));
}

export type Profitability = {
  estimatedCostMinor: number;
  actualCostMinor: number;
  actualRevenueMinor: number;
  estimatedRevenueMinor: number;
  profitMinor: number;
  marginPct: number | null;
  unpaidCostMinor: number;
};

export function computeProfitability(input: {
  costs: CostLike[];
  revenues: Array<{ amountMinor: number; fxRate: number; isEstimate: boolean }>;
}): Profitability {
  const estimatedCostMinor = input.costs
    .filter((cost) => cost.isEstimate)
    .reduce((sum, cost) => sum + toEgpMinor(cost.amountMinor, cost.fxRate), 0);
  const actualCostMinor = input.costs
    .filter((cost) => !cost.isEstimate)
    .reduce((sum, cost) => sum + toEgpMinor(cost.amountMinor, cost.fxRate), 0);
  const estimatedRevenueMinor = input.revenues
    .filter((revenue) => revenue.isEstimate)
    .reduce((sum, revenue) => sum + toEgpMinor(revenue.amountMinor, revenue.fxRate), 0);
  const actualRevenueMinor = input.revenues
    .filter((revenue) => !revenue.isEstimate)
    .reduce((sum, revenue) => sum + toEgpMinor(revenue.amountMinor, revenue.fxRate), 0);
  const unpaidCostMinor = input.costs
    .filter((cost) => !cost.isEstimate && cost.paymentStatus !== "PAID")
    .reduce((sum, cost) => sum + toEgpMinor(cost.amountMinor, cost.fxRate), 0);

  const profitMinor = actualRevenueMinor - actualCostMinor;
  return {
    estimatedCostMinor,
    actualCostMinor,
    actualRevenueMinor,
    estimatedRevenueMinor,
    profitMinor,
    marginPct: actualRevenueMinor > 0 ? (profitMinor / actualRevenueMinor) * 100 : null,
    unpaidCostMinor,
  };
}

export type FinanceInput = {
  costs: CostLike[];
  invoices: InvoiceLike[];
  now?: Date;
};

/**
 * Financial state is derived, never typed by hand: unsettled actual costs or
 * open customer invoices keep the shipment from reading as settled.
 */
export function computeFinanceStatus(input: FinanceInput): FinanceStatus {
  const now = input.now ?? new Date();
  const overdue = input.invoices.some(
    (invoice) =>
      (invoice.status === "ISSUED" || invoice.status === "PARTIALLY_PAID") &&
      invoice.dueDate != null &&
      new Date(invoice.dueDate).getTime() < now.getTime() &&
      invoice.paidMinor < invoice.totalMinor,
  );
  if (overdue) return "OVERDUE";

  const actualCosts = input.costs.filter((cost) => !cost.isEstimate);
  const unpaidCosts = actualCosts.filter(
    (cost) => cost.paymentStatus === "UNPAID" || cost.paymentStatus === "PARTIALLY_PAID",
  );
  const openInvoices = input.invoices.filter(
    (invoice) =>
      invoice.status === "ISSUED" || invoice.status === "PARTIALLY_PAID",
  );

  if (actualCosts.length === 0 && input.invoices.length === 0) return "OPEN";
  if (unpaidCosts.length === 0 && openInvoices.length === 0) {
    const anyPaid =
      actualCosts.some((cost) => cost.paymentStatus === "PAID") ||
      input.invoices.some((invoice) => invoice.paidMinor > 0);
    return anyPaid || actualCosts.length > 0 || input.invoices.length > 0
      ? "SETTLED"
      : "OPEN";
  }

  const anySettled =
    actualCosts.some((cost) => cost.paymentStatus === "PAID") ||
    input.invoices.some((invoice) => invoice.paidMinor > 0);
  return anySettled ? "PARTIALLY_PAID" : "OPEN";
}

export const ALL_CUSTOMS_STATUSES = CUSTOMS_STATUSES;
export const ALL_FREIGHT_STATUSES = FREIGHT_STATUSES;
export const ALL_FINANCE_STATUSES = FINANCE_STATUSES;
export const ALL_DOCUMENT_TYPES = DOCUMENT_TYPES;

/** Allocation rows must not claim more than 100% of a shared cost. */
export function allocationIsValid(input: {
  sharePct: number;
  existingShares: number[];
}): boolean {
  if (input.sharePct <= 0 || input.sharePct > 100) return false;
  const total = input.existingShares.reduce((sum, share) => sum + share, 0);
  return total + input.sharePct <= 100.0001;
}
