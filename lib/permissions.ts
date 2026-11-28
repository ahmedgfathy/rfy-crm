/** Pure RBAC definitions shared by the app and the seed script (no DB access). */
export const PERMISSION_KEYS = [
  // Identity and access
  "users.view",
  "users.create",
  "users.update",
  "users.delete",
  "roles.view",
  "roles.create",
  "roles.update",
  "roles.delete",
  "audit.view",
  "profile.view",
  // Customers
  "customers.view",
  "customers.create",
  "customers.update",
  "customers.delete",
  // Suppliers and carriers
  "suppliers.view",
  "suppliers.create",
  "suppliers.update",
  "suppliers.delete",
  // Shipments
  "shipments.view",
  "shipments.create",
  "shipments.update",
  "shipments.delete",
  "shipments.manage_status",
  // International freight forwarding
  "freight.view",
  "freight.manage",
  // Customs clearance
  "customs.view",
  "customs.manage",
  // Transportation and fleet
  "transport.view",
  "transport.manage",
  "fleet.view",
  "fleet.manage",
  // Warehousing
  "warehouse.view",
  "warehouse.manage",
  // Tracking
  "tracking.view",
  "tracking.manage",
  // Documents
  "documents.view",
  "documents.upload",
  "documents.download",
  "documents.delete",
  // Finance
  "finance.view",
  "finance.manage",
  // Reporting
  "reports.view",
  "reports.export",
  // Notifications
  "notifications.view",
  "notifications.manage",
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export const PERMISSION_DESCRIPTIONS: Record<PermissionKey, string> = {
  "users.view": "View users and their roles",
  "users.create": "Create users",
  "users.update": "Update users and assign roles",
  "users.delete": "Deactivate users and preserve history",
  "roles.view": "View roles and permissions",
  "roles.create": "Create roles",
  "roles.update": "Update roles and their permissions",
  "roles.delete": "Delete roles",
  "audit.view": "View the audit trail",
  "profile.view": "View own profile",
  "customers.view": "View customers and their history",
  "customers.create": "Create customers",
  "customers.update": "Update customers, contacts and addresses",
  "customers.delete": "Deactivate customers",
  "suppliers.view": "View suppliers, carriers and providers",
  "suppliers.create": "Create suppliers and carriers",
  "suppliers.update": "Update suppliers and carriers",
  "suppliers.delete": "Deactivate suppliers and carriers",
  "shipments.view": "View shipments",
  "shipments.create": "Create shipments",
  "shipments.update": "Update shipment details",
  "shipments.delete": "Cancel or deactivate shipments",
  "shipments.manage_status": "Change shipment status and close jobs",
  "freight.view": "View freight bookings and containers",
  "freight.manage": "Create and update freight bookings and containers",
  "customs.view": "View customs clearance cases",
  "customs.manage": "Manage customs declarations, inspections and release",
  "transport.view": "View transport orders and trips",
  "transport.manage": "Dispatch transport orders and record delivery",
  "fleet.view": "View vehicles and drivers",
  "fleet.manage": "Create and update vehicles and drivers",
  "warehouse.view": "View warehouse storage and movements",
  "warehouse.manage": "Record warehouse receipts, handling and issues",
  "tracking.view": "View shipment tracking events",
  "tracking.manage": "Add and update tracking events",
  "documents.view": "View document metadata",
  "documents.upload": "Upload documents",
  "documents.download": "Download documents",
  "documents.delete": "Delete documents",
  "finance.view": "View invoices, payments and expenses",
  "finance.manage": "Create and update financial records",
  "reports.view": "View operational and financial reports",
  "reports.export": "Export reports",
  "notifications.view": "View own notifications",
  "notifications.manage": "Manage notification rules",
};

export const BUILTIN_ROLES = ["ADMIN", "MANAGER", "USER"] as const;
export type BuiltinRole = (typeof BUILTIN_ROLES)[number];

/** Default permissions installed by the seed script. */
export const DEFAULT_ROLE_PERMISSIONS: Record<BuiltinRole, PermissionKey[]> = {
  ADMIN: [...PERMISSION_KEYS],
  MANAGER: [
    "users.view",
    "users.update",
    "profile.view",
    "customers.view",
    "customers.create",
    "customers.update",
    "suppliers.view",
    "suppliers.create",
    "suppliers.update",
    "shipments.view",
    "shipments.create",
    "shipments.update",
    "shipments.manage_status",
    "freight.view",
    "freight.manage",
    "customs.view",
    "customs.manage",
    "transport.view",
    "transport.manage",
    "fleet.view",
    "fleet.manage",
    "warehouse.view",
    "warehouse.manage",
    "tracking.view",
    "tracking.manage",
    "documents.view",
    "documents.upload",
    "documents.download",
    "finance.view",
    "reports.view",
    "notifications.view",
  ],
  USER: ["profile.view", "shipments.view", "tracking.view", "notifications.view"],
};

export function isPermissionKey(value: string): value is PermissionKey {
  return (PERMISSION_KEYS as readonly string[]).includes(value);
}

export function hasPermission(
  permissions: readonly PermissionKey[],
  required: PermissionKey,
) {
  return permissions.includes(required);
}

export function isValidPermissionKey(value: string) {
  return isPermissionKey(value);
}
