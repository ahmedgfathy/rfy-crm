import { handleApiError, parseJson } from "@/lib/api";
import { recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { warehouseSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(request, "warehouse.manage");
    const input = await parseJson(request, warehouseSchema);

    const warehouse = await db.warehouse.create({
      data: {
        code: input.code.trim().toUpperCase(),
        name: input.name,
        location: input.location,
        type: input.type,
        capacityM3: input.capacityM3 ?? null,
        notes: input.notes ?? null,
      },
    });

    await recordAudit({
      userId: auth.user.id,
      action: "CREATE_WAREHOUSE",
      resourceType: "Warehouses",
      resourceId: warehouse.id,
      metadata: { code: warehouse.code, type: warehouse.type },
      request,
    });

    return Response.json({ warehouse }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
