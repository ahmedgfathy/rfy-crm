import argon2 from "argon2";
import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { assertNotLastActiveAdmin, assertValidRoleIds } from "@/lib/admin-guards";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { toUserDto } from "@/lib/dto";
import { hasPermission } from "@/lib/permissions";
import { updateUserSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/users/[id]">;

async function loadUser(id: string) {
  const user = await db.user.findUnique({
    where: { id },
    include: {
      roles: { include: { role: { select: { id: true, name: true } } } },
    },
  });

  if (!user) {
    throw new HttpError(404, "NOT_FOUND", "User not found.");
  }

  return user;
}

export async function GET(_request: Request, ctx: Ctx) {
  try {
    await requireApiAuth(_request, "users.view");
    const { id } = await ctx.params;
    return Response.json({ user: toUserDto(await loadUser(id)) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "users.update");
    const { id } = await ctx.params;
    const input = await parseJson(request, updateUserSchema);
    const roleIds = input.roleIds ? [...new Set(input.roleIds)] : undefined;
    const target = await loadUser(id);
    if (target.deletedAt) {
      throw new HttpError(404, "NOT_FOUND", "User not found.");
    }
    const targetRoles = target.roles.map((entry) => entry.role.name);

    // Managers may edit ordinary users, but never administrators.
    if (
      targetRoles.includes("ADMIN") &&
      !hasPermission(auth.permissions, "roles.update")
    ) {
      throw new HttpError(403, "FORBIDDEN", "Administrators can only be edited by an administrator.");
    }

    if (roleIds !== undefined) {
      if (!hasPermission(auth.permissions, "roles.update")) {
        throw new HttpError(403, "FORBIDDEN", "Only administrators can assign roles.");
      }
      await assertValidRoleIds(roleIds);

      const adminRolesMatching = targetRoles.includes("ADMIN")
        ? await db.role.findMany({
            where: { name: "ADMIN", id: { in: roleIds } },
            select: { id: true },
          })
        : [];
      const keepsAdmin = adminRolesMatching.length > 0;

      if (targetRoles.includes("ADMIN") && !keepsAdmin) {
        await assertNotLastActiveAdmin(id);
      }
    }

    if (input.isActive === false) {
      if (auth.user.id === id) {
        throw new HttpError(400, "CANNOT_DISABLE_SELF", "You cannot disable your own account.");
      }
      await assertNotLastActiveAdmin(id);
    }

    const passwordHash = input.password
      ? await argon2.hash(input.password, { type: argon2.argon2id })
      : undefined;

    const changedRoles = roleIds !== undefined;

    const updated = await db.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id },
        data: {
          email: input.email,
          name: input.name,
          isActive: input.isActive,
          ...(passwordHash ? { passwordHash } : {}),
          ...(changedRoles
            ? {
                roles: {
                  deleteMany: {},
                  create: roleIds!.map((roleId) => ({ roleId })),
                },
              }
            : {}),
        },
        include: { roles: { include: { role: { select: { id: true, name: true } } } } },
      });

      // A password change or deactivation invalidates existing sessions.
      if (passwordHash || input.isActive === false) {
        await tx.session.updateMany({
          where: { userId: id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      return user;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_USER,
      resourceType: "Users",
      resourceId: id,
      metadata: {
        email: input.email ?? null,
        isActive: input.isActive ?? null,
        passwordChanged: Boolean(passwordHash),
      },
      request,
    });

    if (changedRoles) {
      await recordAudit({
        userId: auth.user.id,
        action: AuditAction.UPDATE_USER_ROLES,
        resourceType: "Users",
        resourceId: id,
        metadata: { roleIds },
        request,
      });
    }

    return Response.json({ user: toUserDto(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "users.delete");
    const { id } = await ctx.params;
    const target = await loadUser(id);

    if (target.deletedAt) {
      throw new HttpError(404, "NOT_FOUND", "User not found.");
    }

    if (auth.user.id === id) {
      throw new HttpError(400, "CANNOT_DELETE_SELF", "You cannot delete your own account.");
    }

    await assertNotLastActiveAdmin(id);

    // Soft delete: preserve the user row so audit logs and historical
    // references remain valid. The audit trail is append-only and must not be
    // rewritten just to satisfy a foreign key. Access is revoked immediately.
    await db.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: { isActive: false, deletedAt: new Date() },
      });
      await tx.session.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.DELETE_USER,
      resourceType: "Users",
      resourceId: id,
      metadata: { email: target.email, softDelete: true },
      request,
    });

    return Response.json({ ok: true, deactivated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
