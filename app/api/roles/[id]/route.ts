import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { toRoleDto } from "@/lib/dto";
import { isPermissionKey } from "@/lib/permissions";
import { updateRoleSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/roles/[id]">;

const roleInclude = {
  permissions: { include: { permission: { select: { key: true } } } },
  _count: { select: { users: true } },
} as const;

async function loadRole(id: string) {
  const role = await db.role.findUnique({ where: { id }, include: roleInclude });
  if (!role) {
    throw new HttpError(404, "NOT_FOUND", "Role not found.");
  }
  return role;
}

export async function GET(request: Request, ctx: Ctx) {
  try {
    await requireApiAuth(request, "roles.view");
    const { id } = await ctx.params;
    return Response.json({ role: toRoleDto(await loadRole(id)) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "roles.update");
    const { id } = await ctx.params;
    const input = await parseJson(request, updateRoleSchema);
    const role = await loadRole(id);

    const permissionKeys = input.permissionKeys
      ? [...new Set(input.permissionKeys)]
      : undefined;

    let permissions: Array<{ id: string; key: string }> = [];
    if (permissionKeys) {
      if (!permissionKeys.every(isPermissionKey)) {
        throw new HttpError(
          400,
          "INVALID_PERMISSION",
          "One or more permissions do not exist.",
        );
      }
      if (role.name === "ADMIN") {
        throw new HttpError(
          409,
          "ADMIN_ROLE_IMMUTABLE",
          "The Administrator role always keeps every permission.",
        );
      }
      permissions = await db.permission.findMany({
        where: { key: { in: permissionKeys } },
        select: { id: true, key: true },
      });
    }

    const updated = await db.$transaction(async (tx) => {
      await tx.role.update({
        where: { id },
        data: { description: input.description },
      });

      if (permissionKeys) {
        await tx.rolePermission.deleteMany({ where: { roleId: id } });
        await tx.rolePermission.createMany({
          data: permissions.map((permission) => ({
            roleId: id,
            permissionId: permission.id,
          })),
        });
      }

      return tx.role.findUniqueOrThrow({ where: { id }, include: roleInclude });
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_ROLE,
      resourceType: "Roles",
      resourceId: id,
      metadata: {
        name: role.name,
        permissionKeys: permissionKeys ?? null,
        description: input.description ?? null,
      },
      request,
    });

    return Response.json({ role: toRoleDto(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "roles.delete");
    const { id } = await ctx.params;
    const role = await loadRole(id);

    if (role.isSystem) {
      throw new HttpError(409, "SYSTEM_ROLE", "Built-in roles cannot be deleted.");
    }
    if (role._count.users > 0) {
      throw new HttpError(
        409,
        "ROLE_IN_USE",
        "Remove this role from all users before deleting it.",
      );
    }

    await db.role.delete({ where: { id } });
    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.DELETE_ROLE,
      resourceType: "Roles",
      resourceId: id,
      metadata: { name: role.name },
      request,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
