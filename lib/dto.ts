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
