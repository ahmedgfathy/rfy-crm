/** Minimal, safe shapes passed to the browser — never include password hashes. */
export type UserDto = {
  id: string;
  email: string;
  name: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  roles: string[];
  roleIds: string[];
};

export type RoleDto = {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
  userCount: number;
};

export type AuditLogDto = {
  id: string;
  userId: string | null;
  userEmail: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  metadata: unknown;
  ipAddress: string | null;
  createdAt: string;
};

export type CustomerContactDto = {
  id: string;
  name: string;
  title: string | null;
  email: string | null;
  phone: string | null;
  isPrimary: boolean;
};

export type CustomerAddressDto = {
  id: string;
  type: string;
  label: string | null;
  line1: string;
  line2: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  isPrimary: boolean;
};

export type CustomerDto = {
  id: string;
  code: string;
  type: string;
  name: string;
  companyName: string | null;
  email: string | null;
  phone: string | null;
  taxNumber: string | null;
  commercialRegistration: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  contacts: CustomerContactDto[];
  addresses: CustomerAddressDto[];
  shipmentCount?: number;
};

export type SupplierDto = {
  id: string;
  code: string;
  type: string;
  name: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  taxNumber: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  shipmentCount?: number;
};

export type ShipmentEventDto = {
  id: string;
  shipmentId: string;
  status: string | null;
  eventAt: string;
  location: string | null;
  description: string;
  isCustomerVisible: boolean;
  source: string;
  createdByEmail: string | null;
  createdAt: string;
};

export type ShipmentDto = {
  id: string;
  reference: string;
  direction: string;
  terminal: string | null;
  customerId: string;
  customerName: string;
  supplierId: string | null;
  supplierName: string | null;
  status: string;
  transportMode: string;
  shipmentType: string;
  originCountry: string | null;
  originCity: string | null;
  destinationCountry: string | null;
  destinationCity: string | null;
  cargoDescription: string | null;
  packages: number;
  quantity: number;
  weightKg: number;
  volumeM3: number;
  dimensions: string | null;
  shipperName: string | null;
  shipperAddress: string | null;
  consigneeName: string | null;
  consigneeAddress: string | null;
  assignedToId: string | null;
  assignedToName: string | null;
  createdById: string | null;
  createdByName: string | null;
  estimatedPickupAt: string | null;
  estimatedDeliveryAt: string | null;
  actualPickupAt: string | null;
  actualDeliveryAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  eventCount?: number;
};

export function toRoleDto(role: {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: Array<{ permission: { key: string } }>;
  _count?: { users: number };
}): RoleDto {
  return {
    id: role.id,
    name: role.name,
    description: role.description,
    isSystem: role.isSystem,
    permissions: role.permissions.map((entry) => entry.permission.key).sort(),
    userCount: role._count?.users ?? 0,
  };
}

export function toUserDto(user: {
  id: string;
  email: string;
  name: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  roles?: Array<{ role: { id: string; name: string } }>;
}): UserDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    roles: (user.roles ?? []).map((entry) => entry.role.name).sort(),
    roleIds: (user.roles ?? []).map((entry) => entry.role.id).sort(),
  };
}

export function toCustomerDto(customer: {
  id: string;
  code: string;
  type: string;
  name: string;
  companyName: string | null;
  email: string | null;
  phone: string | null;
  taxNumber: string | null;
  commercialRegistration: string | null;
  status: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  contacts?: Array<{
    id: string;
    name: string;
    title: string | null;
    email: string | null;
    phone: string | null;
    isPrimary: boolean;
  }>;
  addresses?: Array<{
    id: string;
    type: string;
    label: string | null;
    line1: string;
    line2: string | null;
    city: string | null;
    state: string | null;
    postalCode: string | null;
    country: string | null;
    isPrimary: boolean;
  }>;
  _count?: { shipments: number };
}): CustomerDto {
  return {
    id: customer.id,
    code: customer.code,
    type: customer.type,
    name: customer.name,
    companyName: customer.companyName,
    email: customer.email,
    phone: customer.phone,
    taxNumber: customer.taxNumber,
    commercialRegistration: customer.commercialRegistration,
    status: customer.status,
    notes: customer.notes,
    createdAt: customer.createdAt.toISOString(),
    updatedAt: customer.updatedAt.toISOString(),
    contacts: (customer.contacts ?? []).map((contact) => ({
      id: contact.id,
      name: contact.name,
      title: contact.title,
      email: contact.email,
      phone: contact.phone,
      isPrimary: contact.isPrimary,
    })),
    addresses: (customer.addresses ?? []).map((address) => ({
      id: address.id,
      type: address.type,
      label: address.label,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      isPrimary: address.isPrimary,
    })),
    shipmentCount: customer._count?.shipments,
  };
}

export function toSupplierDto(supplier: {
  id: string;
  code: string;
  type: string;
  name: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  taxNumber: string | null;
  status: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count?: { shipments: number };
}): SupplierDto {
  return {
    id: supplier.id,
    code: supplier.code,
    type: supplier.type,
    name: supplier.name,
    contactName: supplier.contactName,
    email: supplier.email,
    phone: supplier.phone,
    address: supplier.address,
    taxNumber: supplier.taxNumber,
    status: supplier.status,
    notes: supplier.notes,
    createdAt: supplier.createdAt.toISOString(),
    updatedAt: supplier.updatedAt.toISOString(),
    shipmentCount: supplier._count?.shipments,
  };
}

export function toShipmentEventDto(event: {
  id: string;
  shipmentId: string;
  status: string | null;
  eventAt: Date;
  location: string | null;
  description: string;
  isCustomerVisible: boolean;
  source: string;
  createdAt: Date;
  createdBy?: { email: string } | null;
}): ShipmentEventDto {
  return {
    id: event.id,
    shipmentId: event.shipmentId,
    status: event.status,
    eventAt: event.eventAt.toISOString(),
    location: event.location,
    description: event.description,
    isCustomerVisible: event.isCustomerVisible,
    source: event.source,
    createdByEmail: event.createdBy?.email ?? null,
    createdAt: event.createdAt.toISOString(),
  };
}

export function toShipmentDto(shipment: {
  id: string;
  reference: string;
  direction: string;
  terminal: string | null;
  customerId: string;
  supplierId: string | null;
  status: string;
  transportMode: string;
  shipmentType: string;
  originCountry: string | null;
  originCity: string | null;
  destinationCountry: string | null;
  destinationCity: string | null;
  cargoDescription: string | null;
  packages: number;
  quantity: number;
  weightKg: number;
  volumeM3: number;
  dimensions: string | null;
  shipperName: string | null;
  shipperAddress: string | null;
  consigneeName: string | null;
  consigneeAddress: string | null;
  assignedToId: string | null;
  createdById: string | null;
  estimatedPickupAt: Date | null;
  estimatedDeliveryAt: Date | null;
  actualPickupAt: Date | null;
  actualDeliveryAt: Date | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  customer?: { name: string } | null;
  supplier?: { name: string } | null;
  assignedTo?: { name: string | null; email: string } | null;
  createdBy?: { name: string | null; email: string } | null;
  _count?: { events: number };
}): ShipmentDto {
  return {
    id: shipment.id,
    reference: shipment.reference,
    direction: shipment.direction,
    terminal: shipment.terminal,
    customerId: shipment.customerId,
    customerName: shipment.customer?.name ?? "—",
    supplierId: shipment.supplierId,
    supplierName: shipment.supplier?.name ?? null,
    status: shipment.status,
    transportMode: shipment.transportMode,
    shipmentType: shipment.shipmentType,
    originCountry: shipment.originCountry,
    originCity: shipment.originCity,
    destinationCountry: shipment.destinationCountry,
    destinationCity: shipment.destinationCity,
    cargoDescription: shipment.cargoDescription,
    packages: shipment.packages,
    quantity: shipment.quantity,
    weightKg: shipment.weightKg,
    volumeM3: shipment.volumeM3,
    dimensions: shipment.dimensions,
    shipperName: shipment.shipperName,
    shipperAddress: shipment.shipperAddress,
    consigneeName: shipment.consigneeName,
    consigneeAddress: shipment.consigneeAddress,
    assignedToId: shipment.assignedToId,
    assignedToName:
      shipment.assignedTo?.name ?? shipment.assignedTo?.email ?? null,
    createdById: shipment.createdById,
    createdByName:
      shipment.createdBy?.name ?? shipment.createdBy?.email ?? null,
    estimatedPickupAt: shipment.estimatedPickupAt?.toISOString() ?? null,
    estimatedDeliveryAt: shipment.estimatedDeliveryAt?.toISOString() ?? null,
    actualPickupAt: shipment.actualPickupAt?.toISOString() ?? null,
    actualDeliveryAt: shipment.actualDeliveryAt?.toISOString() ?? null,
    notes: shipment.notes,
    createdAt: shipment.createdAt.toISOString(),
    updatedAt: shipment.updatedAt.toISOString(),
    eventCount: shipment._count?.events,
  };
}
