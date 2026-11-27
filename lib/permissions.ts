/** Pure RBAC definitions shared by the app and the seed script (no DB access). */
export const PERMISSION_KEYS = [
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
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export const PERMISSION_DESCRIPTIONS: Record<PermissionKey, string> = {
  "users.view": "View users and their roles",
  "users.create": "Create users",
  "users.update": "Update users and assign roles",
  "users.delete": "Delete users",
  "roles.view": "View roles and permissions",
  "roles.create": "Create roles",
  "roles.update": "Update roles and their permissions",
  "roles.delete": "Delete roles",
  "audit.view": "View the audit trail",
  "profile.view": "View own profile",
};

export const BUILTIN_ROLES = ["ADMIN", "MANAGER", "USER"] as const;
export type BuiltinRole = (typeof BUILTIN_ROLES)[number];

/** Default permissions installed by the seed script. */
export const DEFAULT_ROLE_PERMISSIONS: Record<BuiltinRole, PermissionKey[]> = {
  ADMIN: [...PERMISSION_KEYS],
  MANAGER: ["users.view", "users.update", "profile.view"],
  USER: ["profile.view"],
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
