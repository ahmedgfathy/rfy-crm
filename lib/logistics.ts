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

/* ------------------------------------------------------------------ */
/* Trade direction and import/export identifiers                      */
/* ------------------------------------------------------------------ */

export const SHIPMENT_DIRECTIONS = ["IMPORT", "EXPORT", "DOMESTIC"] as const;
export type ShipmentDirection = (typeof SHIPMENT_DIRECTIONS)[number];

export const SHIPMENT_DIRECTION_LABELS: Record<ShipmentDirection, string> = {
  IMPORT: "Import",
  EXPORT: "Export",
  DOMESTIC: "Domestic",
};

/**
 * ACID is an Advance Cargo Information declaration number for one import
 * shipment. It is recorded manually because RFY has no authorised NAFEZA API.
 */
export const ACID_STATUSES = [
  "NOT_REQUIRED",
  "PENDING",
  "ISSUED",
  "VALIDATED",
  "REJECTED",
  "EXPIRED",
] as const;
export type AcidStatus = (typeof ACID_STATUSES)[number];

export const ACID_STATUS_LABELS: Record<AcidStatus, string> = {
  NOT_REQUIRED: "Not required",
  PENDING: "Pending",
  ISSUED: "Issued",
  VALIDATED: "Validated by carrier",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
};

export const INCOTERMS = [
  "EXW",
  "FCA",
  "FAS",
  "FOB",
  "CFR",
  "CIF",
  "CPT",
  "CIP",
  "DAP",
  "DPU",
  "DDP",
] as const;
export type Incoterm = (typeof INCOTERMS)[number];

/* ------------------------------------------------------------------ */
/* Independent status dimensions                                      */
/* ------------------------------------------------------------------ */

export const FREIGHT_STATUSES = [
  "NOT_STARTED",
  "BOOKED",
  "IN_TRANSIT",
  "ARRIVED",
  "DISCHARGED",
  "COMPLETED",
  "CANCELLED",
] as const;
export type FreightStatus = (typeof FREIGHT_STATUSES)[number];

export const FREIGHT_STATUS_LABELS: Record<FreightStatus, string> = {
  NOT_STARTED: "Not started",
  BOOKED: "Booked",
  IN_TRANSIT: "In transit",
  ARRIVED: "Arrived",
  DISCHARGED: "Discharged",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const CUSTOMS_STATUSES = [
  "NOT_STARTED",
  "PRE_CLEARANCE",
  "CLASSIFICATION",
  "DECLARATION",
  "REGULATORY_APPROVALS",
  "INSPECTION",
  "VALUATION",
  "PAYMENT",
  "RELEASED",
  "WITHDRAWN",
  "BLOCKED",
] as const;
export type CustomsStatus = (typeof CUSTOMS_STATUSES)[number];

export const CUSTOMS_STATUS_LABELS: Record<CustomsStatus, string> = {
  NOT_STARTED: "Not started",
  PRE_CLEARANCE: "Pre-clearance review",
  CLASSIFICATION: "Classification (HS code)",
  DECLARATION: "Declaration registered",
  REGULATORY_APPROVALS: "Regulatory approvals",
  INSPECTION: "Inspection",
  VALUATION: "Valuation",
  PAYMENT: "Duty and fee payment",
  RELEASED: "Released",
  WITHDRAWN: "Withdrawn from port",
  BLOCKED: "Blocked",
};

export const TRANSPORT_STATUSES = [
  "NOT_STARTED",
  "PENDING_ASSIGNMENT",
  "ASSIGNED",
  "DISPATCHED",
  "PICKED_UP",
  "IN_TRANSIT",
  "ARRIVED",
  "DELIVERED",
  "COMPLETED",
  "DELAYED",
  "ON_HOLD",
  "CANCELLED",
  "FAILED_DELIVERY",
  "CARGO_DAMAGED",
] as const;
export type TransportStatus = (typeof TRANSPORT_STATUSES)[number];

export const TRANSPORT_STATUS_LABELS: Record<TransportStatus, string> = {
  NOT_STARTED: "Not started",
  PENDING_ASSIGNMENT: "Pending assignment",
  ASSIGNED: "Assigned",
  DISPATCHED: "Dispatched",
  PICKED_UP: "Picked up",
  IN_TRANSIT: "In transit",
  ARRIVED: "Arrived",
  DELIVERED: "Delivered",
  COMPLETED: "Completed",
  DELAYED: "Delayed",
  ON_HOLD: "On hold",
  CANCELLED: "Cancelled",
  FAILED_DELIVERY: "Failed delivery",
  CARGO_DAMAGED: "Cargo damaged",
};

export const WAREHOUSE_STATUSES = [
  "NOT_STARTED",
  "RECEIVED",
  "IN_STORAGE",
  "HANDLING",
  "RELEASED",
] as const;
export type WarehouseStatus = (typeof WAREHOUSE_STATUSES)[number];

export const WAREHOUSE_STATUS_LABELS: Record<WarehouseStatus, string> = {
  NOT_STARTED: "Not started",
  RECEIVED: "Received",
  IN_STORAGE: "In storage",
  HANDLING: "Handling",
  RELEASED: "Released from warehouse",
};

export const DOCUMENT_STATUSES = ["PENDING", "INCOMPLETE", "COMPLETE", "WAIVED"] as const;
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  PENDING: "Not started",
  INCOMPLETE: "Incomplete",
  COMPLETE: "Complete",
  WAIVED: "Waived",
};

export const FINANCE_STATUSES = [
  "OPEN",
  "PARTIALLY_PAID",
  "SETTLED",
  "OVERDUE",
] as const;
export type FinanceStatus = (typeof FINANCE_STATUSES)[number];

export const FINANCE_STATUS_LABELS: Record<FinanceStatus, string> = {
  OPEN: "Open",
  PARTIALLY_PAID: "Partially paid",
  SETTLED: "Settled",
  OVERDUE: "Overdue",
};

export const STATUS_TONES: Record<
  string,
  "neutral" | "info" | "warning" | "success" | "danger"
> = {
  NOT_STARTED: "neutral",
  PENDING: "neutral",
  OPEN: "neutral",
  DRAFT: "neutral",
  BOOKED: "info",
  ASSIGNED: "info",
  DISPATCHED: "info",
  PICKED_UP: "info",
  IN_TRANSIT: "info",
  ARRIVED: "info",
  DISCHARGED: "info",
  PRE_CLEARANCE: "info",
  CLASSIFICATION: "info",
  DECLARATION: "info",
  REGULATORY_APPROVALS: "warning",
  INSPECTION: "warning",
  VALUATION: "warning",
  PAYMENT: "warning",
  DELAYED: "warning",
  ON_HOLD: "warning",
  INCOMPLETE: "warning",
  PARTIALLY_PAID: "warning",
  BLOCKED: "danger",
  FAILED_DELIVERY: "danger",
  CARGO_DAMAGED: "danger",
  OVERDUE: "danger",
  RELEASED: "success",
  DELIVERED: "success",
  COMPLETED: "success",
  WITHDRAWN: "success",
  SETTLED: "success",
  COMPLETE: "success",
  CANCELLED: "neutral",
  WAIVED: "neutral",
};

function transitions<T extends string>(table: Record<T, readonly T[]>) {
  return table;
}

export const FREIGHT_STATUS_TRANSITIONS = transitions<FreightStatus>({
  NOT_STARTED: ["BOOKED", "CANCELLED"],
  BOOKED: ["IN_TRANSIT", "CANCELLED"],
  IN_TRANSIT: ["ARRIVED", "CANCELLED"],
  ARRIVED: ["DISCHARGED", "COMPLETED"],
  DISCHARGED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
});

/**
 * Customs stages are sequential but may loop back: a rejected inspection sends
 * the case back to regulatory approvals, and an under-valuation sends it back
 * to valuation.
 */
export const CUSTOMS_STATUS_TRANSITIONS = transitions<CustomsStatus>({
  NOT_STARTED: ["PRE_CLEARANCE", "BLOCKED"],
  PRE_CLEARANCE: ["CLASSIFICATION", "BLOCKED"],
  CLASSIFICATION: ["DECLARATION", "BLOCKED"],
  DECLARATION: ["REGULATORY_APPROVALS", "INSPECTION", "VALUATION", "BLOCKED"],
  REGULATORY_APPROVALS: ["INSPECTION", "VALUATION", "BLOCKED"],
  INSPECTION: ["VALUATION", "REGULATORY_APPROVALS", "BLOCKED"],
  VALUATION: ["PAYMENT", "INSPECTION", "BLOCKED"],
  PAYMENT: ["RELEASED", "BLOCKED"],
  RELEASED: ["WITHDRAWN"],
  WITHDRAWN: [],
  BLOCKED: [
    "PRE_CLEARANCE",
    "CLASSIFICATION",
    "DECLARATION",
    "REGULATORY_APPROVALS",
    "INSPECTION",
    "VALUATION",
    "PAYMENT",
  ],
});

export const TRANSPORT_STATUS_TRANSITIONS = transitions<TransportStatus>({
  NOT_STARTED: ["PENDING_ASSIGNMENT", "CANCELLED"],
  PENDING_ASSIGNMENT: ["ASSIGNED", "ON_HOLD", "CANCELLED"],
  ASSIGNED: ["DISPATCHED", "ON_HOLD", "CANCELLED"],
  DISPATCHED: ["PICKED_UP", "ON_HOLD", "DELAYED", "CANCELLED"],
  PICKED_UP: ["IN_TRANSIT", "DELAYED", "ON_HOLD", "CARGO_DAMAGED", "CANCELLED"],
  IN_TRANSIT: ["ARRIVED", "DELAYED", "ON_HOLD", "CARGO_DAMAGED", "CANCELLED"],
  ARRIVED: ["DELIVERED", "FAILED_DELIVERY", "ON_HOLD", "DELAYED"],
  DELIVERED: ["COMPLETED"],
  COMPLETED: [],
  DELAYED: ["IN_TRANSIT", "ARRIVED", "DELIVERED", "ON_HOLD", "CANCELLED"],
  ON_HOLD: ["ASSIGNED", "DISPATCHED", "IN_TRANSIT", "ARRIVED", "CANCELLED"],
  CANCELLED: [],
  FAILED_DELIVERY: ["ARRIVED", "ON_HOLD", "CANCELLED"],
  CARGO_DAMAGED: ["ARRIVED", "ON_HOLD", "CANCELLED"],
});

export const FREIGHT_BOOKING_STATUSES = [
  "DRAFT",
  "REQUESTED",
  "CONFIRMED",
  "IN_TRANSIT",
  "ARRIVED",
  "CLOSED",
  "CANCELLED",
] as const;
export type FreightBookingStatus = (typeof FREIGHT_BOOKING_STATUSES)[number];

export const FREIGHT_BOOKING_STATUS_LABELS: Record<FreightBookingStatus, string> = {
  DRAFT: "Draft",
  REQUESTED: "Requested",
  CONFIRMED: "Confirmed",
  IN_TRANSIT: "In transit",
  ARRIVED: "Arrived",
  CLOSED: "Closed",
  CANCELLED: "Cancelled",
};

export const FREIGHT_BOOKING_TRANSITIONS = transitions<FreightBookingStatus>({
  DRAFT: ["REQUESTED", "CONFIRMED", "CANCELLED"],
  REQUESTED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_TRANSIT", "CANCELLED"],
  IN_TRANSIT: ["ARRIVED", "CANCELLED"],
  ARRIVED: ["CLOSED"],
  CLOSED: [],
  CANCELLED: [],
});

/** Maps a booking status onto the shipment-level freight dimension. */
export const BOOKING_TO_FREIGHT_STATUS: Record<FreightBookingStatus, FreightStatus> = {
  DRAFT: "NOT_STARTED",
  REQUESTED: "BOOKED",
  CONFIRMED: "BOOKED",
  IN_TRANSIT: "IN_TRANSIT",
  ARRIVED: "ARRIVED",
  CLOSED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

export const CONTAINER_TYPES = [
  "DRY_20",
  "DRY_40",
  "HIGH_CUBE_40",
  "REEFER_20",
  "REEFER_40",
  "OPEN_TOP_20",
  "FLAT_RACK_20",
  "FLAT_RACK_40",
  "LCL_CONSOLIDATION",
] as const;
export type ContainerType = (typeof CONTAINER_TYPES)[number];

export const CONTAINER_TYPE_LABELS: Record<ContainerType, string> = {
  DRY_20: 'Dry 20\'',
  DRY_40: 'Dry 40\'',
  HIGH_CUBE_40: 'High cube 40\'',
  REEFER_20: 'Reefer 20\'',
  REEFER_40: 'Reefer 40\'',
  OPEN_TOP_20: 'Open top 20\'',
  FLAT_RACK_20: 'Flat rack 20\'',
  FLAT_RACK_40: 'Flat rack 40\'',
  LCL_CONSOLIDATION: "LCL consolidation",
};

export const CONTAINER_STATUSES = [
  "PLANNED",
  "ASSIGNED",
  "LOADED",
  "DISCHARGED",
  "GATE_OUT",
  "RETURNED",
] as const;
export type ContainerStatus = (typeof CONTAINER_STATUSES)[number];

export const CONTAINER_STATUS_LABELS: Record<ContainerStatus, string> = {
  PLANNED: "Planned",
  ASSIGNED: "Assigned",
  LOADED: "Loaded",
  DISCHARGED: "Discharged",
  GATE_OUT: "Gate out",
  RETURNED: "Empty returned",
};

export const FREIGHT_MODES = ["FCL", "LCL", "AIR", "LAND", "MULTIMODAL"] as const;
export type FreightMode = (typeof FREIGHT_MODES)[number];

export const FREIGHT_MODE_LABELS: Record<FreightMode, string> = {
  FCL: "Sea FCL",
  LCL: "Sea LCL",
  AIR: "Air freight",
  LAND: "Land freight",
  MULTIMODAL: "Multimodal",
};

/* ------------------------------------------------------------------ */
/* Document catalogue                                                 */
/* ------------------------------------------------------------------ */

export const DOCUMENT_TYPES = [
  "COMMERCIAL_INVOICE",
  "PACKING_LIST",
  "BILL_OF_LADING",
  "HOUSE_BILL_OF_LADING",
  "AIR_WAYBILL",
  "CERTIFICATE_OF_ORIGIN",
  "ACID",
  "UCR",
  "CARGOX_REFERENCE",
  "DELIVERY_ORDER",
  "CUSTOMS_DECLARATION",
  "INSPECTION_REPORT",
  "CUSTOMS_RELEASE_PERMIT",
  "GATE_PASS",
  "TRANSPORT_DOCUMENT",
  "PROOF_OF_DELIVERY",
  "WAREHOUSE_RECEIPT",
  "REGULATORY_CERTIFICATE",
  "OTHER",
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  COMMERCIAL_INVOICE: "Commercial invoice",
  PACKING_LIST: "Packing list",
  BILL_OF_LADING: "Bill of lading",
  HOUSE_BILL_OF_LADING: "House bill of lading",
  AIR_WAYBILL: "Air waybill",
  CERTIFICATE_OF_ORIGIN: "Certificate of origin",
  ACID: "ACID declaration",
  UCR: "UCR declaration",
  CARGOX_REFERENCE: "CargoX reference",
  DELIVERY_ORDER: "Delivery order",
  CUSTOMS_DECLARATION: "Customs declaration",
  INSPECTION_REPORT: "Inspection report",
  CUSTOMS_RELEASE_PERMIT: "Customs release permit",
  GATE_PASS: "Gate pass",
  TRANSPORT_DOCUMENT: "Transport document",
  PROOF_OF_DELIVERY: "Proof of delivery",
  WAREHOUSE_RECEIPT: "Warehouse receipt",
  REGULATORY_CERTIFICATE: "Regulatory certificate",
  OTHER: "Other",
};

export const DOCUMENT_VALIDATION_STATUSES = [
  "PENDING",
  "VALID",
  "REJECTED",
  "EXPIRED",
  "WAIVED",
] as const;
export type DocumentValidationStatus = (typeof DOCUMENT_VALIDATION_STATUSES)[number];

export const DOCUMENT_VALIDATION_LABELS: Record<DocumentValidationStatus, string> = {
  PENDING: "Pending review",
  VALID: "Valid",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
  WAIVED: "Waived",
};

/**
 * Baseline document checklist. Regulatory documents are added on top from the
 * configurable `RegulatoryRequirement` table, never hardcoded here.
 */
export function baselineDocumentTypes(input: {
  direction: string;
  transportMode: string;
  shipmentType: string;
}): DocumentType[] {
  const required: DocumentType[] = ["COMMERCIAL_INVOICE", "PACKING_LIST"];

  if (input.transportMode === "SEA" || input.shipmentType === "FCL" || input.shipmentType === "LCL") {
    required.push("BILL_OF_LADING");
  } else if (input.transportMode === "AIR" || input.shipmentType === "EXPRESS") {
    required.push("AIR_WAYBILL");
  } else {
    required.push("TRANSPORT_DOCUMENT");
  }

  if (input.direction === "IMPORT") {
    required.push("ACID", "DELIVERY_ORDER", "CUSTOMS_DECLARATION", "CUSTOMS_RELEASE_PERMIT");
  }

  if (input.direction === "EXPORT") {
    required.push("UCR", "CUSTOMS_DECLARATION", "CUSTOMS_RELEASE_PERMIT");
  }

  return required;
}

/* ------------------------------------------------------------------ */
/* Costs, revenue and invoices                                        */
/* ------------------------------------------------------------------ */

export const COST_CATEGORIES = [
  "INTERNATIONAL_FREIGHT",
  "ORIGIN_CHARGES",
  "DESTINATION_CHARGES",
  "CUSTOMS_BROKER_FEE",
  "CUSTOMS_DUTIES",
  "CUSTOMS_TAXES",
  "INSPECTION_FEES",
  "PORT_HANDLING",
  "TERMINAL_CHARGES",
  "STORAGE",
  "DEMURRAGE",
  "DETENTION",
  "TRUCKING",
  "LOADING_UNLOADING",
  "WAREHOUSE_CHARGES",
  "INSURANCE",
  "OTHER",
] as const;
export type CostCategory = (typeof COST_CATEGORIES)[number];

export const COST_CATEGORY_LABELS: Record<CostCategory, string> = {
  INTERNATIONAL_FREIGHT: "International freight",
  ORIGIN_CHARGES: "Origin charges",
  DESTINATION_CHARGES: "Destination charges",
  CUSTOMS_BROKER_FEE: "Customs broker fee",
  CUSTOMS_DUTIES: "Customs duties",
  CUSTOMS_TAXES: "Customs taxes (VAT)",
  INSPECTION_FEES: "Inspection fees",
  PORT_HANDLING: "Port handling",
  TERMINAL_CHARGES: "Terminal charges",
  STORAGE: "Storage",
  DEMURRAGE: "Demurrage",
  DETENTION: "Detention",
  TRUCKING: "Trucking",
  LOADING_UNLOADING: "Loading / unloading",
  WAREHOUSE_CHARGES: "Warehouse charges",
  INSURANCE: "Insurance",
  OTHER: "Other",
};

export const REVENUE_CATEGORIES = [
  "FREIGHT_CHARGE",
  "CUSTOMS_SERVICE",
  "TRANSPORT_CHARGE",
  "WAREHOUSE_CHARGE",
  "HANDLING",
  "DOCUMENTATION",
  "OTHER",
] as const;
export type RevenueCategory = (typeof REVENUE_CATEGORIES)[number];

export const REVENUE_CATEGORY_LABELS: Record<RevenueCategory, string> = {
  FREIGHT_CHARGE: "Freight charge",
  CUSTOMS_SERVICE: "Customs clearance service",
  TRANSPORT_CHARGE: "Transport charge",
  WAREHOUSE_CHARGE: "Warehouse charge",
  HANDLING: "Cargo handling",
  DOCUMENTATION: "Documentation",
  OTHER: "Other",
};

export const COST_PAYMENT_STATUSES = [
  "UNPAID",
  "PARTIALLY_PAID",
  "PAID",
  "DISPUTED",
] as const;
export type CostPaymentStatus = (typeof COST_PAYMENT_STATUSES)[number];

export const COST_PAYMENT_STATUS_LABELS: Record<CostPaymentStatus, string> = {
  UNPAID: "Unpaid",
  PARTIALLY_PAID: "Partially paid",
  PAID: "Paid",
  DISPUTED: "Disputed",
};

export const INVOICE_DIRECTIONS = ["RECEIVABLE", "PAYABLE"] as const;
export type InvoiceDirection = (typeof INVOICE_DIRECTIONS)[number];

export const INVOICE_STATUSES = [
  "DRAFT",
  "ISSUED",
  "PARTIALLY_PAID",
  "PAID",
  "VOID",
] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  DRAFT: "Draft",
  ISSUED: "Issued",
  PARTIALLY_PAID: "Partially paid",
  PAID: "Paid",
  VOID: "Void",
};

export const INVOICE_TRANSITIONS: Record<InvoiceStatus, readonly InvoiceStatus[]> = {
  DRAFT: ["ISSUED", "VOID"],
  ISSUED: ["PARTIALLY_PAID", "PAID", "VOID"],
  PARTIALLY_PAID: ["PAID", "VOID"],
  PAID: [],
  VOID: [],
};

/* ------------------------------------------------------------------ */
/* Transport and fleet                                                */
/* ------------------------------------------------------------------ */

export const VEHICLE_TYPES = [
  "CONTAINER_TRUCK",
  "FLATBED",
  "BOX_TRUCK",
  "REFRIGERATED_TRUCK",
  "LIGHT_COMMERCIAL",
  "OTHER",
] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  CONTAINER_TRUCK: "Container truck",
  FLATBED: "Flatbed truck",
  BOX_TRUCK: "Box truck",
  REFRIGERATED_TRUCK: "Refrigerated truck",
  LIGHT_COMMERCIAL: "Light commercial vehicle",
  OTHER: "Other",
};

export const TRANSPORT_SERVICE_TYPES = [
  "PORT_TO_DOOR",
  "DOOR_TO_PORT",
  "DOOR_TO_DOOR",
  "WAREHOUSE_TO_DOOR",
  "EMPTY_RETURN",
  "OTHER",
] as const;
export type TransportServiceType = (typeof TRANSPORT_SERVICE_TYPES)[number];

export const TRANSPORT_SERVICE_LABELS: Record<TransportServiceType, string> = {
  PORT_TO_DOOR: "Port / airport to door",
  DOOR_TO_PORT: "Door to port / airport",
  DOOR_TO_DOOR: "Door to door",
  WAREHOUSE_TO_DOOR: "Warehouse to door",
  EMPTY_RETURN: "Empty container return",
  OTHER: "Other",
};

export const TRANSPORT_STOP_TYPES = ["PICKUP", "DELIVERY", "STOP", "RETURN"] as const;
export type TransportStopType = (typeof TRANSPORT_STOP_TYPES)[number];

export const CUSTOMS_PROCEDURE_STAGES = [
  "DOCUMENT_REVIEW",
  "ELIGIBILITY_REVIEW",
  "CLASSIFICATION",
  "DECLARATION_PREPARATION",
  "DECLARATION_REGISTRATION",
  "REGULATORY_APPROVAL",
  "INSPECTION_SCHEDULING",
  "INSPECTION",
  "VALUATION",
  "PAYMENT",
  "RELEASE_AUTHORIZATION",
  "PORT_WITHDRAWAL",
] as const;
export type CustomsProcedureStage = (typeof CUSTOMS_PROCEDURE_STAGES)[number];

export const CUSTOMS_PROCEDURE_LABELS: Record<CustomsProcedureStage, string> = {
  DOCUMENT_REVIEW: "Document review",
  ELIGIBILITY_REVIEW: "Importer eligibility review",
  CLASSIFICATION: "HS code classification",
  DECLARATION_PREPARATION: "Declaration preparation",
  DECLARATION_REGISTRATION: "Declaration registration",
  REGULATORY_APPROVAL: "Regulatory approvals",
  INSPECTION_SCHEDULING: "Inspection scheduling",
  INSPECTION: "Inspection and sampling",
  VALUATION: "Customs valuation",
  PAYMENT: "Duty and fee payment",
  RELEASE_AUTHORIZATION: "Release authorization",
  PORT_WITHDRAWAL: "Port withdrawal",
};

export const CUSTOMS_PROCEDURE_STATUSES = [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
  "WAIVED",
  "BLOCKED",
] as const;
export type CustomsProcedureStatus = (typeof CUSTOMS_PROCEDURE_STATUSES)[number];

export const INSPECTION_RESULTS = [
  "PENDING",
  "PASSED",
  "PASSED_WITH_SAMPLES",
  "FAILED",
  "RE_INSPECTION_REQUIRED",
] as const;
export type InspectionResult = (typeof INSPECTION_RESULTS)[number];

export const CUSTOMS_PAYMENT_KINDS = [
  "DUTIES",
  "TAXES",
  "INSPECTION_FEES",
  "BROKER_FEES",
  "PORT_FEES",
  "OTHER",
] as const;
export type CustomsPaymentKind = (typeof CUSTOMS_PAYMENT_KINDS)[number];

export const CUSTOMS_PAYMENT_KIND_LABELS: Record<CustomsPaymentKind, string> = {
  DUTIES: "Customs duties",
  TAXES: "Taxes (VAT)",
  INSPECTION_FEES: "Inspection fees",
  BROKER_FEES: "Broker fees",
  PORT_FEES: "Port fees",
  OTHER: "Other",
};

export function generateFreightBookingReference(now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `FRT-${date}-${suffix}`;
}

export function generateCustomsCaseReference(now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `CUS-${date}-${suffix}`;
}

export function generateTransportOrderReference(now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `TRN-${date}-${suffix}`;
}

export function generateInvoiceNumber(direction: string, now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${direction === "PAYABLE" ? "PINV" : "SINV"}-${date}-${suffix}`;
}

export function isOneOf<T extends string>(
  values: readonly T[],
  value: string,
): value is T {
  return (values as readonly string[]).includes(value);
}
