/** Shared logistics domain constants and rules (pure, safe for server and client). */

export const SHIPMENT_STATUSES = [
  "DRAFT",
  "BOOKED",
  "PICKED_UP",
  "IN_TRANSIT",
  "CUSTOMS_CLEARANCE",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "ON_HOLD",
  "DELAYED",
  "CANCELLED",
  "RETURNED",
] as const;

export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  DRAFT: "Draft",
  BOOKED: "Booked",
  PICKED_UP: "Picked up",
  IN_TRANSIT: "In transit",
  CUSTOMS_CLEARANCE: "Customs clearance",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  ON_HOLD: "On hold",
  DELAYED: "Delayed",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};

export const SHIPMENT_STATUS_TONES: Record<
  ShipmentStatus,
  "neutral" | "info" | "warning" | "success" | "danger"
> = {
  DRAFT: "neutral",
  BOOKED: "info",
  PICKED_UP: "info",
  IN_TRANSIT: "info",
  CUSTOMS_CLEARANCE: "warning",
  OUT_FOR_DELIVERY: "warning",
  DELIVERED: "success",
  ON_HOLD: "warning",
  DELAYED: "danger",
  CANCELLED: "neutral",
  RETURNED: "danger",
};

/**
 * Controlled status lifecycle. Terminal states have no outgoing transitions.
 * ON_HOLD and DELAYED can resume into the operational pipeline.
 */
export const SHIPMENT_STATUS_TRANSITIONS: Record<
  ShipmentStatus,
  readonly ShipmentStatus[]
> = {
  DRAFT: ["BOOKED", "CANCELLED"],
  BOOKED: ["PICKED_UP", "ON_HOLD", "CANCELLED"],
  PICKED_UP: ["IN_TRANSIT", "ON_HOLD", "DELAYED", "CANCELLED", "RETURNED"],
  IN_TRANSIT: [
    "CUSTOMS_CLEARANCE",
    "OUT_FOR_DELIVERY",
    "ON_HOLD",
    "DELAYED",
    "CANCELLED",
    "RETURNED",
  ],
  CUSTOMS_CLEARANCE: [
    "OUT_FOR_DELIVERY",
    "IN_TRANSIT",
    "ON_HOLD",
    "DELAYED",
    "RETURNED",
  ],
  OUT_FOR_DELIVERY: ["DELIVERED", "ON_HOLD", "DELAYED", "RETURNED"],
  DELIVERED: ["RETURNED"],
  ON_HOLD: [
    "BOOKED",
    "PICKED_UP",
    "IN_TRANSIT",
    "CUSTOMS_CLEARANCE",
    "OUT_FOR_DELIVERY",
    "DELAYED",
    "CANCELLED",
  ],
  DELAYED: [
    "IN_TRANSIT",
    "CUSTOMS_CLEARANCE",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "ON_HOLD",
    "CANCELLED",
  ],
  CANCELLED: [],
  RETURNED: [],
};

export const TERMINAL_SHIPMENT_STATUSES: readonly ShipmentStatus[] = [
  "CANCELLED",
  "RETURNED",
];

export function isShipmentStatus(value: string): value is ShipmentStatus {
  return (SHIPMENT_STATUSES as readonly string[]).includes(value);
}

export function canTransitionShipment(
  from: ShipmentStatus,
  to: ShipmentStatus,
): boolean {
  return SHIPMENT_STATUS_TRANSITIONS[from].includes(to);
}

export const TRANSPORT_MODES = [
  "AIR",
  "SEA",
  "LAND",
  "RAIL",
  "MULTIMODAL",
  "OTHER",
] as const;
export type TransportMode = (typeof TRANSPORT_MODES)[number];

export const TRANSPORT_MODE_LABELS: Record<TransportMode, string> = {
  AIR: "Air",
  SEA: "Sea",
  LAND: "Land",
  RAIL: "Rail",
  MULTIMODAL: "Multimodal",
  OTHER: "Other",
};

export const SHIPMENT_TYPES = [
  "GENERAL",
  "EXPRESS",
  "FCL",
  "LCL",
  "FTL",
  "LTL",
  "COURIER",
  "CUSTOMS_ONLY",
] as const;
export type ShipmentType = (typeof SHIPMENT_TYPES)[number];

export const CUSTOMER_TYPES = ["COMPANY", "INDIVIDUAL"] as const;
export type CustomerType = (typeof CUSTOMER_TYPES)[number];

export const CUSTOMER_STATUSES = ["ACTIVE", "INACTIVE", "BLOCKED"] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export const SUPPLIER_TYPES = [
  "SUPPLIER",
  "CARRIER",
  "FREIGHT_FORWARDER",
  "CUSTOMS_BROKER",
  "TRANSPORT_COMPANY",
] as const;
export type SupplierType = (typeof SUPPLIER_TYPES)[number];

export const SUPPLIER_TYPE_LABELS: Record<SupplierType, string> = {
  SUPPLIER: "Supplier",
  CARRIER: "Carrier",
  FREIGHT_FORWARDER: "Freight forwarder",
  CUSTOMS_BROKER: "Customs broker",
  TRANSPORT_COMPANY: "Transport company",
};

export const SUPPLIER_STATUSES = ["ACTIVE", "INACTIVE", "BLOCKED"] as const;
export type SupplierStatus = (typeof SUPPLIER_STATUSES)[number];

export function generateShipmentReference(now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SHP-${date}-${suffix}`;
}

export function generateCustomerCode(now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CUS-${date}-${suffix}`;
}

export function generateSupplierCode(now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SUP-${date}-${suffix}`;
}
