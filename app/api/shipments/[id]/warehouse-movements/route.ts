import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadActiveShipment } from "@/lib/logistics-api";
import { warehouseMovementSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "warehouse.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, warehouseMovementSchema);
    await loadActiveShipment(id);

    const warehouse = await db.warehouse.findFirst({
      where: { id: input.warehouseId, status: "ACTIVE" },
      select: { id: true, name: true },
    });
    if (!warehouse) {
      throw new HttpError(400, "INVALID_WAREHOUSE", "The selected warehouse is not active.");
    }

    const movement = await db.$transaction(async (tx) => {
      const created = await tx.warehouseMovement.create({
        data: {
          warehouseId: warehouse.id,
          shipmentId: id,
          type: input.type,
          quantity: input.quantity,
          unit: input.unit,
          occurredAt: input.occurredAt ?? new Date(),
          reference: input.reference ?? null,
          customsSupervised: input.customsSupervised,
          notes: input.notes ?? null,
        },
      });

      await appendShipmentEvent(tx, {
        shipmentId: id,
        category: "WAREHOUSE",
        description: `Warehouse ${input.type.toLowerCase()} at ${warehouse.name}`,
        referenceType: "WarehouseMovement",
        referenceId: created.id,
        createdById: auth.user.id,
      });

      await refreshShipmentDimensions(tx, id);
      return created;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.WAREHOUSE_MOVEMENT,
      resourceType: "WarehouseMovements",
      resourceId: movement.id,
      metadata: {
        shipmentId: id,
        type: movement.type,
        customsSupervised: movement.customsSupervised,
      },
      request,
    });

    return Response.json({ movement }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
