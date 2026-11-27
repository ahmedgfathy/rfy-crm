import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { listRoles } from "@/lib/data/roles";
import { db } from "@/lib/db";
import { toRoleDto } from "@/lib/dto";
import { isPermissionKey } from "@/lib/permissions";
import { createRoleSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    await requireApiAuth(request, "roles.view");

    return Response.json({ data: await listRoles() });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(request, "roles.create");
    const input = await parseJson(request, createRoleSchema);
    const permissionKeys = [...new Set(input.permissionKeys)];

    if (!permissionKeys.every(isPermissionKey)) {
      throw new HttpError(
        400,
        "INVALID_PERMISSION",
        "One or more permissions do not exist.",
      );
    }

    const role = await db.role.create({
      data: {
        name: input.name,
        description: input.description ?? null,
        permissions: {
          create: permissionKeys.map((key) => ({
            permission: { connect: { key } },
          })),
        },
      },
      include: {
        permissions: { include: { permission: { select: { key: true } } } },
        _count: { select: { users: true } },
      },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_ROLE,
      resourceType: "Roles",
      resourceId: role.id,
      metadata: { name: role.name, permissionKeys },
      request,
    });

    return Response.json({ role: toRoleDto(role) }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
