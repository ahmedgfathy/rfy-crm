import { z } from "zod";
import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { warehouseSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/fleet/warehouses/[id]">;

const warehouseUpdateSchema = warehouseSchema.extend({
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

async function loadWarehouse(id: string) {
  const warehouse = await db.warehouse.findUnique({ where: { id } });
  if (!warehouse) {
    throw new HttpError(404, "NOT_FOUND", "Warehouse not found.");
  }
  return warehouse;
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "warehouse.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, warehouseUpdateSchema);
    await loadWarehouse(id);

    const warehouse = await db.warehouse.update({
      where: { id },
      data: {
        code: input.code.trim().toUpperCase(),
        name: input.name,
        location: input.location,
        type: input.type,
        capacityM3: input.capacityM3 ?? null,
        notes: input.notes ?? null,
        status: input.status ?? undefined,
      },
    });

    await recordAudit({
      userId: auth.user.id,
      action: "UPDATE_WAREHOUSE",
      resourceType: "Warehouses",
      resourceId: warehouse.id,
      metadata: { code: warehouse.code, status: warehouse.status },
      request,
    });

    return Response.json({ warehouse });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "warehouse.manage");
    const { id } = await ctx.params;
    await loadWarehouse(id);

    const warehouse = await db.warehouse.update({
      where: { id },
      data: { status: "INACTIVE" },
    });

    await recordAudit({
      userId: auth.user.id,
      action: "DEACTIVATE_WAREHOUSE",
      resourceType: "Warehouses",
      resourceId: warehouse.id,
      metadata: { code: warehouse.code },
      request,
    });

    return Response.json({ deactivated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
