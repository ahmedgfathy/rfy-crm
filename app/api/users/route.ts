import argon2 from "argon2";
import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { assertValidRoleIds } from "@/lib/admin-guards";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { listUsers } from "@/lib/data/users";
import { toUserDto } from "@/lib/dto";
import { userListQuerySchema, createUserSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    await requireApiAuth(request, "users.view");

    const params = userListQuerySchema.safeParse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    if (!params.success) {
      throw new HttpError(400, "VALIDATION_ERROR", "Invalid query parameters.");
    }

    return Response.json(await listUsers(params.data));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(request, "users.create");
    const input = await parseJson(request, createUserSchema);
    const roleIds = [...new Set(input.roleIds)];
    await assertValidRoleIds(roleIds);

    const passwordHash = await argon2.hash(input.password, {
      type: argon2.argon2id,
    });

    const user = await db.user.create({
      data: {
        email: input.email,
        name: input.name ?? null,
        passwordHash,
        roles: {
          create: roleIds.map((roleId) => ({ roleId })),
        },
      },
      include: { roles: { include: { role: { select: { id: true, name: true } } } } },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_USER,
      resourceType: "Users",
      resourceId: user.id,
      metadata: { email: user.email, roleIds },
      request,
    });

    return Response.json({ user: toUserDto(user) }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
