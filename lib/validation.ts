import { z } from "zod";
import {
  CUSTOMER_STATUSES,
  CUSTOMER_TYPES,
  SHIPMENT_STATUSES,
  SHIPMENT_TYPES,
  SUPPLIER_STATUSES,
  SUPPLIER_TYPES,
  TRANSPORT_MODES,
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
  location: optionalText(200),
  description: z.string().trim().min(1).max(1000),
  eventAt: nullableDate.optional(),
  isCustomerVisible: z.boolean().default(false),
});
