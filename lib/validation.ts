import { z } from "zod";
import {
  ACID_STATUSES,
  CONTAINER_STATUSES,
  CONTAINER_TYPES,
  COST_CATEGORIES,
  COST_PAYMENT_STATUSES,
  CUSTOMER_STATUSES,
  CUSTOMER_TYPES,
  CUSTOMS_PAYMENT_KINDS,
  CUSTOMS_PROCEDURE_STAGES,
  CUSTOMS_PROCEDURE_STATUSES,
  CUSTOMS_STATUSES,
  DOCUMENT_TYPES,
  DOCUMENT_VALIDATION_STATUSES,
  FREIGHT_BOOKING_STATUSES,
  FREIGHT_MODES,
  INCOTERMS,
  INSPECTION_RESULTS,
  INVOICE_DIRECTIONS,
  INVOICE_STATUSES,
  REVENUE_CATEGORIES,
  SHIPMENT_DIRECTIONS,
  SHIPMENT_STATUSES,
  SHIPMENT_TYPES,
  SUPPLIER_STATUSES,
  SUPPLIER_TYPES,
  TRANSPORT_MODES,
  TRANSPORT_SERVICE_TYPES,
  TRANSPORT_STATUSES,
  TRANSPORT_STOP_TYPES,
  VEHICLE_TYPES,
} from "./logistics";

const email = z.email().transform((value) => value.trim().toLowerCase());

const optionalEmail = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.email().transform((value) => value.trim().toLowerCase()).optional(),
);

const nullableEmail = z.preprocess(
  (value) => (value === "" ? null : value),
  z.email().transform((value) => value.trim().toLowerCase()).nullable(),
);

const optionalText = (max: number) =>
  z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.string().trim().max(max).optional(),
  );

const nullableText = (max: number) =>
  z.preprocess(
    (value) => (value === "" ? null : value),
    z.string().trim().max(max).nullable(),
  );

const nullableDate = z.preprocess(
  (value) => (value === "" || value === null ? null : value),
  z.coerce.date().nullable(),
);

const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
};

export const passwordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters.")
  .max(128, "Password must be at most 128 characters.")
  .regex(/[A-Za-z]/, "Password must contain a letter.")
  .regex(/[0-9]/, "Password must contain a number.");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required.").max(128),
});

export const createUserSchema = z.object({
  email,
  password: passwordSchema,
  name: z.string().trim().min(1).max(100).optional(),
  roleIds: z.array(z.string().min(1)).max(20).default([]),
});

export const updateUserSchema = z
  .object({
    email: email.optional(),
    name: z.string().trim().min(1).max(100).nullable().optional(),
    password: passwordSchema.optional(),
    isActive: z.boolean().optional(),
    roleIds: z.array(z.string().min(1)).max(20).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

export const roleNameSchema = z
  .string()
  .trim()
  .min(2)
  .max(50)
  .regex(/^[A-Z][A-Z0-9_]*$/, "Use uppercase letters, numbers and underscores.");

export const createRoleSchema = z.object({
  name: roleNameSchema,
  description: z.string().trim().max(200).optional(),
  permissionKeys: z.array(z.string().min(1)).max(100).default([]),
});

export const updateRoleSchema = z
  .object({
    description: z.string().trim().max(200).nullable().optional(),
    permissionKeys: z.array(z.string().min(1)).max(100).optional(),
  })
  .refine(
    (value) => value.description !== undefined || value.permissionKeys !== undefined,
    "Provide at least one field to update.",
  );

export const userListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  ...pagination,
});

export const auditListQuerySchema = z.object({
  action: z.string().trim().max(50).optional(),
  userId: z.string().trim().max(100).optional(),
  resourceType: z.string().trim().max(50).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  ...pagination,
});

/* ------------------------------------------------------------------ */
/* Customers                                                           */
/* ------------------------------------------------------------------ */

export const customerContactSchema = z.object({
  name: z.string().trim().min(1).max(150),
  title: optionalText(100),
  email: optionalEmail,
  phone: optionalText(50),
  isPrimary: z.boolean().default(false),
});

export const customerAddressSchema = z.object({
  type: z.enum(["BILLING", "SHIPPING"]).default("SHIPPING"),
  label: optionalText(50),
  line1: z.string().trim().min(1).max(200),
  line2: optionalText(200),
  city: optionalText(100),
  state: optionalText(100),
  postalCode: optionalText(30),
  country: optionalText(100),
  isPrimary: z.boolean().default(false),
});

export const customerCreateSchema = z.object({
  code: z.string().trim().max(50).optional(),
  type: z.enum(CUSTOMER_TYPES).default("COMPANY"),
  name: z.string().trim().min(1).max(200),
  companyName: optionalText(200),
  email: optionalEmail,
  phone: optionalText(50),
  taxNumber: optionalText(50),
  commercialRegistration: optionalText(50),
  status: z.enum(CUSTOMER_STATUSES).default("ACTIVE"),
  notes: z.string().trim().max(2000).optional(),
  contacts: z.array(customerContactSchema).max(20).default([]),
  addresses: z.array(customerAddressSchema).max(20).default([]),
});

export const customerUpdateSchema = z
  .object({
    type: z.enum(CUSTOMER_TYPES).optional(),
    name: z.string().trim().min(1).max(200).optional(),
    companyName: nullableText(200).optional(),
    email: nullableEmail.optional(),
    phone: nullableText(50).optional(),
    taxNumber: nullableText(50).optional(),
    commercialRegistration: nullableText(50).optional(),
    status: z.enum(CUSTOMER_STATUSES).optional(),
    notes: nullableText(2000).optional(),
    contacts: z.array(customerContactSchema).max(20).optional(),
    addresses: z.array(customerAddressSchema).max(20).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

export const customerListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(CUSTOMER_STATUSES).optional(),
  ...pagination,
});

/* ------------------------------------------------------------------ */
/* Suppliers and carriers                                              */
/* ------------------------------------------------------------------ */

export const supplierCreateSchema = z.object({
  code: z.string().trim().max(50).optional(),
  type: z.enum(SUPPLIER_TYPES).default("SUPPLIER"),
  name: z.string().trim().min(1).max(200),
  contactName: optionalText(150),
  email: optionalEmail,
  phone: optionalText(50),
  address: optionalText(300),
  taxNumber: optionalText(50),
  status: z.enum(SUPPLIER_STATUSES).default("ACTIVE"),
  notes: z.string().trim().max(2000).optional(),
});

export const supplierUpdateSchema = z
  .object({
    type: z.enum(SUPPLIER_TYPES).optional(),
    name: z.string().trim().min(1).max(200).optional(),
    contactName: nullableText(150).optional(),
    email: nullableEmail.optional(),
    phone: nullableText(50).optional(),
    address: nullableText(300).optional(),
    taxNumber: nullableText(50).optional(),
    status: z.enum(SUPPLIER_STATUSES).optional(),
    notes: nullableText(2000).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

export const supplierListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  type: z.enum(SUPPLIER_TYPES).optional(),
  status: z.enum(SUPPLIER_STATUSES).optional(),
  ...pagination,
});

/* ------------------------------------------------------------------ */
/* Shipments                                                           */
/* ------------------------------------------------------------------ */

const nonNegativeNumber = z.coerce.number().min(0);
const optionalId = z.preprocess(
  (value) => (value === "" || value === null ? null : value),
  z.string().min(1).nullable(),
);

export const shipmentCreateSchema = z.object({
  reference: z.string().trim().max(50).optional(),
  customerId: z.string().min(1),
  supplierId: optionalId.optional(),
  direction: z.enum(SHIPMENT_DIRECTIONS).default("IMPORT"),
  incoterms: z.enum(INCOTERMS).optional(),
  hsCode: optionalText(20),
  commodityCategory: optionalText(100),
  goodsValue: nonNegativeNumber.optional(),
  goodsCurrency: optionalText(3),
  acidNumber: optionalText(60),
  acidIssuedAt: nullableDate.optional(),
  acidStatus: z.enum(ACID_STATUSES).default("NOT_REQUIRED"),
  nafezaReference: optionalText(100),
  ucReference: optionalText(100),
  portOfLoading: optionalText(150),
  portOfDischarge: optionalText(150),
  terminal: optionalText(150),
  deliveryLocation: optionalText(300),
  customsBrokerId: optionalId.optional(),
  operationsOwnerId: optionalId.optional(),
  transportMode: z.enum(TRANSPORT_MODES).default("AIR"),
  shipmentType: z.enum(SHIPMENT_TYPES).default("GENERAL"),
  originCountry: optionalText(100),
  originCity: optionalText(100),
  destinationCountry: optionalText(100),
  destinationCity: optionalText(100),
  cargoDescription: z.string().trim().max(2000).optional(),
  packages: nonNegativeNumber.int().max(1_000_000).default(0),
  quantity: nonNegativeNumber.int().max(1_000_000).default(0),
  weightKg: nonNegativeNumber.max(100_000_000).default(0),
  volumeM3: nonNegativeNumber.max(1_000_000).default(0),
  dimensions: optionalText(200),
  shipperName: optionalText(200),
  shipperAddress: optionalText(500),
  consigneeName: optionalText(200),
  consigneeAddress: optionalText(500),
  assignedToId: optionalId.optional(),
  estimatedPickupAt: nullableDate.optional(),
  estimatedDeliveryAt: nullableDate.optional(),
  actualPickupAt: nullableDate.optional(),
  actualDeliveryAt: nullableDate.optional(),
  notes: z.string().trim().max(4000).optional(),
});

export const shipmentUpdateSchema = z
  .object({
    customerId: z.string().min(1).optional(),
    supplierId: optionalId.optional(),
    direction: z.enum(SHIPMENT_DIRECTIONS).optional(),
    incoterms: z.enum(INCOTERMS).nullable().optional(),
    hsCode: nullableText(20).optional(),
    commodityCategory: nullableText(100).optional(),
    goodsValue: nonNegativeNumber.nullable().optional(),
    goodsCurrency: z.string().trim().length(3).optional(),
    acidNumber: nullableText(60).optional(),
    acidIssuedAt: nullableDate.optional(),
    acidStatus: z.enum(ACID_STATUSES).optional(),
    nafezaReference: nullableText(100).optional(),
    ucReference: nullableText(100).optional(),
    portOfLoading: nullableText(150).optional(),
    portOfDischarge: nullableText(150).optional(),
    terminal: nullableText(150).optional(),
    deliveryLocation: nullableText(300).optional(),
    customsBrokerId: optionalId.optional(),
    operationsOwnerId: optionalId.optional(),
    transportMode: z.enum(TRANSPORT_MODES).optional(),
    shipmentType: z.enum(SHIPMENT_TYPES).optional(),
    originCountry: nullableText(100).optional(),
    originCity: nullableText(100).optional(),
    destinationCountry: nullableText(100).optional(),
    destinationCity: nullableText(100).optional(),
    cargoDescription: nullableText(2000).optional(),
    packages: nonNegativeNumber.int().max(1_000_000).optional(),
    quantity: nonNegativeNumber.int().max(1_000_000).optional(),
    weightKg: nonNegativeNumber.max(100_000_000).optional(),
    volumeM3: nonNegativeNumber.max(1_000_000).optional(),
    dimensions: nullableText(200).optional(),
    shipperName: nullableText(200).optional(),
    shipperAddress: nullableText(500).optional(),
    consigneeName: nullableText(200).optional(),
    consigneeAddress: nullableText(500).optional(),
    assignedToId: optionalId.optional(),
    estimatedPickupAt: nullableDate.optional(),
    estimatedDeliveryAt: nullableDate.optional(),
    actualPickupAt: nullableDate.optional(),
    actualDeliveryAt: nullableDate.optional(),
    notes: nullableText(4000).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

export const shipmentListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(SHIPMENT_STATUSES).optional(),
  transportMode: z.enum(TRANSPORT_MODES).optional(),
  customerId: z.string().trim().max(100).optional(),
  supplierId: z.string().trim().max(100).optional(),
  ...pagination,
});

export const shipmentStatusChangeSchema = z.object({
  status: z.enum(SHIPMENT_STATUSES),
  location: optionalText(200),
  description: z.string().trim().max(1000).optional(),
  eventAt: nullableDate.optional(),
  isCustomerVisible: z.boolean().default(true),
});

export const shipmentEventCreateSchema = z.object({
  status: z.enum(SHIPMENT_STATUSES).optional(),
  category: z
    .enum(["GENERAL", "FREIGHT", "CUSTOMS", "TRANSPORT", "WAREHOUSE", "FINANCE", "DOCUMENTS"])
    .default("GENERAL"),
  location: optionalText(200),
  description: z.string().trim().min(1).max(1000),
  eventAt: nullableDate.optional(),
  isCustomerVisible: z.boolean().default(false),
});

/* ------------------------------------------------------------------ */
/* Freight forwarding                                                  */
/* ------------------------------------------------------------------ */

const money = z.coerce.number().min(0).max(1_000_000_000_000);

export const freightBookingSchema = z.object({
  mode: z.enum(FREIGHT_MODES).default("FCL"),
  direction: z.enum(SHIPMENT_DIRECTIONS).default("IMPORT"),
  carrierId: optionalId.optional(),
  forwarderId: optionalId.optional(),
  bookingNumber: optionalText(80),
  masterBlNumber: optionalText(80),
  houseBlNumber: optionalText(80),
  awbNumber: optionalText(80),
  vessel: optionalText(120),
  voyage: optionalText(60),
  flightNumber: optionalText(60),
  portOfLoading: optionalText(150),
  portOfDischarge: optionalText(150),
  terminal: optionalText(150),
  etd: nullableDate.optional(),
  eta: nullableDate.optional(),
  atd: nullableDate.optional(),
  ata: nullableDate.optional(),
  notes: z.string().trim().max(2000).optional(),
});

export const freightBookingUpdateSchema = z
  .object({
    status: z.enum(FREIGHT_BOOKING_STATUSES).optional(),
    carrierId: optionalId.optional(),
    forwarderId: optionalId.optional(),
    bookingNumber: nullableText(80).optional(),
    masterBlNumber: nullableText(80).optional(),
    houseBlNumber: nullableText(80).optional(),
    awbNumber: nullableText(80).optional(),
    vessel: nullableText(120).optional(),
    voyage: nullableText(60).optional(),
    flightNumber: nullableText(60).optional(),
    portOfLoading: nullableText(150).optional(),
    portOfDischarge: nullableText(150).optional(),
    terminal: nullableText(150).optional(),
    etd: nullableDate.optional(),
    eta: nullableDate.optional(),
    atd: nullableDate.optional(),
    ata: nullableDate.optional(),
    notes: nullableText(2000).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

export const containerCreateSchema = z.object({
  number: z.string().trim().min(1).max(30),
  sealNumber: optionalText(30),
  type: z.enum(CONTAINER_TYPES).default("DRY_20"),
  status: z.enum(CONTAINER_STATUSES).default("PLANNED"),
  grossWeightKg: nonNegativeNumber.optional(),
  tareWeightKg: nonNegativeNumber.optional(),
  shipmentId: optionalId.optional(),
  emptyReturnDueAt: nullableDate.optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const containerUpdateSchema = z
  .object({
    sealNumber: nullableText(30).optional(),
    type: z.enum(CONTAINER_TYPES).optional(),
    status: z.enum(CONTAINER_STATUSES).optional(),
    shipmentId: optionalId.optional(),
    grossWeightKg: nonNegativeNumber.nullable().optional(),
    tareWeightKg: nonNegativeNumber.nullable().optional(),
    gateOutAt: nullableDate.optional(),
    emptyReturnDueAt: nullableDate.optional(),
    emptyReturnedAt: nullableDate.optional(),
    notes: nullableText(1000).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

/* ------------------------------------------------------------------ */
/* Customs clearance                                                   */
/* ------------------------------------------------------------------ */

export const customsCaseCreateSchema = z.object({
  type: z.enum(["IMPORT", "EXPORT"]).default("IMPORT"),
  brokerId: optionalId.optional(),
  customsOffice: optionalText(150),
  declarationNumber: optionalText(80),
  acidNumber: optionalText(60),
  ucReference: optionalText(100),
  hsCode: optionalText(20),
  notes: z.string().trim().max(2000).optional(),
});

export const customsCaseUpdateSchema = z
  .object({
    status: z.enum(CUSTOMS_STATUSES).optional(),
    brokerId: optionalId.optional(),
    customsOffice: nullableText(150).optional(),
    declarationNumber: nullableText(80).optional(),
    acidNumber: nullableText(60).optional(),
    ucReference: nullableText(100).optional(),
    hsCode: nullableText(20).optional(),
    valuationAmount: money.nullable().optional(),
    valuationCurrency: nullableText(3).optional(),
    valuationSource: nullableText(300).optional(),
    preferentialTreatment: nullableText(200).optional(),
    releasePermitReference: nullableText(100).optional(),
    releasedAt: nullableDate.optional(),
    withdrawnAt: nullableDate.optional(),
    portWithdrawalEligible: z.boolean().optional(),
    notes: nullableText(2000).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

export const customsProcedureSchema = z.object({
  stage: z.enum(CUSTOMS_PROCEDURE_STAGES),
  status: z.enum(CUSTOMS_PROCEDURE_STATUSES).default("PENDING"),
  authority: optionalText(150),
  notes: optionalText(1000),
  startedAt: nullableDate.optional(),
  completedAt: nullableDate.optional(),
});

export const customsInspectionSchema = z.object({
  authority: z.string().trim().min(1).max(150),
  status: z
    .enum(["REQUESTED", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
    .default("REQUESTED"),
  requestedAt: nullableDate.optional(),
  scheduledAt: nullableDate.optional(),
  inspectedAt: nullableDate.optional(),
  result: z.enum(INSPECTION_RESULTS).optional(),
  sampleReference: optionalText(100),
  reportReference: optionalText(100),
  notes: optionalText(1000),
});

export const customsPaymentSchema = z.object({
  kind: z.enum(CUSTOMS_PAYMENT_KINDS).default("DUTIES"),
  reference: optionalText(100),
  receiptReference: optionalText(100),
  amount: money,
  currency: z.string().trim().length(3).default("EGP"),
  paidAt: nullableDate.optional(),
  paidTo: optionalText(150),
  notes: optionalText(1000),
});

export const regulatoryRequirementSchema = z.object({
  commodityCategory: z.string().trim().min(1).max(100),
  direction: z.enum(SHIPMENT_DIRECTIONS).default("IMPORT"),
  authority: z.string().trim().min(1).max(150),
  documentType: z.enum(DOCUMENT_TYPES),
  isMandatory: z.boolean().default(true),
  notes: optionalText(1000),
});

/* ------------------------------------------------------------------ */
/* Transportation                                                      */
/* ------------------------------------------------------------------ */

export const transportOrderCreateSchema = z.object({
  serviceType: z.enum(TRANSPORT_SERVICE_TYPES).default("PORT_TO_DOOR"),
  transportCompanyId: optionalId.optional(),
  vehicleId: optionalId.optional(),
  driverId: optionalId.optional(),
  containerId: optionalId.optional(),
  pickupLocation: z.string().trim().min(1).max(300),
  deliveryLocation: z.string().trim().min(1).max(300),
  cargoDescription: optionalText(1000),
  weightKg: nonNegativeNumber.optional(),
  containerReturnDueAt: nullableDate.optional(),
  notes: z.string().trim().max(2000).optional(),
  stops: z
    .array(
      z.object({
        type: z.enum(TRANSPORT_STOP_TYPES).default("STOP"),
        location: z.string().trim().min(1).max(300),
        plannedAt: nullableDate.optional(),
        notes: optionalText(500),
      }),
    )
    .max(10)
    .default([]),
});

export const transportOrderUpdateSchema = z
  .object({
    status: z.enum(TRANSPORT_STATUSES).optional(),
    transportCompanyId: optionalId.optional(),
    vehicleId: optionalId.optional(),
    driverId: optionalId.optional(),
    containerId: optionalId.optional(),
    pickupLocation: z.string().trim().min(1).max(300).optional(),
    deliveryLocation: z.string().trim().min(1).max(300).optional(),
    cargoDescription: nullableText(1000).optional(),
    weightKg: nonNegativeNumber.nullable().optional(),
    dispatchAt: nullableDate.optional(),
    pickupAt: nullableDate.optional(),
    arrivalAt: nullableDate.optional(),
    deliveredAt: nullableDate.optional(),
    delayReason: nullableText(500).optional(),
    deliveryException: nullableText(1000).optional(),
    exceptionDocumentedBy: nullableText(200).optional(),
    containerReturnDueAt: nullableDate.optional(),
    emptyContainerReturnedAt: nullableDate.optional(),
    notes: nullableText(2000).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

export const deliveryProofSchema = z.object({
  receivedByName: z.string().trim().min(1).max(200),
  receivedAt: nullableDate.optional(),
  condition: z.enum(["OK", "DAMAGED", "PARTIAL", "SHORTAGE"]).default("OK"),
  fileReference: optionalText(500),
  notes: optionalText(1000),
});

export const vehicleSchema = z.object({
  plateNumber: z.string().trim().min(2).max(30),
  type: z.enum(VEHICLE_TYPES).default("CONTAINER_TRUCK"),
  ownership: z.enum(["OWNED", "CONTRACTED"]).default("OWNED"),
  supplierId: optionalId.optional(),
  capacityKg: nonNegativeNumber.optional(),
  registrationExpiry: nullableDate.optional(),
  permitExpiry: nullableDate.optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "MAINTENANCE"]).default("ACTIVE"),
  notes: optionalText(1000),
});

export const driverSchema = z.object({
  name: z.string().trim().min(1).max(150),
  phone: optionalText(50),
  licenseNumber: z.string().trim().min(2).max(50),
  licenseExpiry: nullableDate.optional(),
  supplierId: optionalId.optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).default("ACTIVE"),
  notes: optionalText(1000),
});

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

export const documentCreateSchema = z.object({
  type: z.enum(DOCUMENT_TYPES),
  reference: optionalText(150),
  issueDate: nullableDate.optional(),
  expiryDate: nullableDate.optional(),
  validationStatus: z.enum(DOCUMENT_VALIDATION_STATUSES).default("PENDING"),
  fileReference: optionalText(500),
  customsCaseId: optionalId.optional(),
  transportOrderId: optionalId.optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const documentUpdateSchema = z
  .object({
    reference: nullableText(150).optional(),
    issueDate: nullableDate.optional(),
    expiryDate: nullableDate.optional(),
    validationStatus: z.enum(DOCUMENT_VALIDATION_STATUSES).optional(),
    fileReference: nullableText(500).optional(),
    notes: nullableText(1000).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

/* ------------------------------------------------------------------ */
/* Costs, revenue and invoices                                         */
/* ------------------------------------------------------------------ */

export const costCreateSchema = z.object({
  category: z.enum(COST_CATEGORIES),
  description: optionalText(300),
  vendorId: optionalId.optional(),
  bookingId: optionalId.optional(),
  transportOrderId: optionalId.optional(),
  invoiceId: optionalId.optional(),
  amount: money,
  currency: z.string().trim().length(3).default("EGP"),
  fxRate: z.coerce.number().min(0.000001).max(100000).default(1),
  tax: money.default(0),
  isEstimate: z.boolean().default(false),
  paymentStatus: z.enum(COST_PAYMENT_STATUSES).default("UNPAID"),
  paymentReference: optionalText(120),
  incurredAt: nullableDate.optional(),
  sharedCostId: optionalId.optional(),
  allocationSharePct: z.coerce.number().min(0.01).max(100).optional(),
  notes: optionalText(1000),
});

export const costUpdateSchema = z
  .object({
    category: z.enum(COST_CATEGORIES).optional(),
    description: nullableText(300).optional(),
    amount: money.optional(),
    currency: z.string().trim().length(3).optional(),
    fxRate: z.coerce.number().min(0.000001).max(100000).optional(),
    tax: money.optional(),
    isEstimate: z.boolean().optional(),
    paymentStatus: z.enum(COST_PAYMENT_STATUSES).optional(),
    paymentReference: nullableText(120).optional(),
    invoiceId: optionalId.optional(),
    incurredAt: nullableDate.optional(),
    notes: nullableText(1000).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

export const revenueCreateSchema = z.object({
  category: z.enum(REVENUE_CATEGORIES),
  description: optionalText(300),
  amount: money,
  currency: z.string().trim().length(3).default("EGP"),
  fxRate: z.coerce.number().min(0.000001).max(100000).default(1),
  tax: money.default(0),
  isEstimate: z.boolean().default(false),
  recognizedAt: nullableDate.optional(),
  invoiceId: optionalId.optional(),
  notes: optionalText(1000),
});

export const invoiceCreateSchema = z.object({
  direction: z.enum(INVOICE_DIRECTIONS).default("RECEIVABLE"),
  status: z.enum(INVOICE_STATUSES).default("DRAFT"),
  customerId: optionalId.optional(),
  supplierId: optionalId.optional(),
  issueDate: nullableDate.optional(),
  dueDate: nullableDate.optional(),
  currency: z.string().trim().length(3).default("EGP"),
  total: money.default(0),
  paid: money.default(0),
  notes: optionalText(1000),
});

export const invoiceUpdateSchema = z
  .object({
    status: z.enum(INVOICE_STATUSES).optional(),
    issueDate: nullableDate.optional(),
    dueDate: nullableDate.optional(),
    total: money.optional(),
    paid: money.optional(),
    notes: nullableText(1000).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

export const warehouseMovementSchema = z.object({
  warehouseId: z.string().min(1),
  type: z.enum(["RECEIPT", "ISSUE", "HANDLING", "TRANSFER"]).default("RECEIPT"),
  quantity: nonNegativeNumber.int().max(1_000_000).default(0),
  unit: z.enum(["PACKAGE", "PALLET", "KG", "CBM", "CONTAINER"]).default("PACKAGE"),
  occurredAt: nullableDate.optional(),
  reference: optionalText(100),
  customsSupervised: z.boolean().default(false),
  notes: optionalText(1000),
});

export const warehouseSchema = z.object({
  code: z.string().trim().min(2).max(30),
  name: z.string().trim().min(1).max(200),
  location: z.string().trim().min(1).max(300),
  type: z.enum(["GENERAL", "BONDED", "CFS", "COLD"]).default("GENERAL"),
  capacityM3: nonNegativeNumber.optional(),
  notes: optionalText(1000),
});
