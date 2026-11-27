import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { getShipment } from "@/lib/data/shipments";
import { db } from "@/lib/db";
import { SHIPMENT_STATUS_LABELS } from "@/lib/logistics";
import { assertValidShipmentTransition } from "@/lib/shipment-status";
import { shipmentStatusChangeSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/shipments/[id]/status">;

export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "shipments.manage_status");
    const { id } = await ctx.params;
    const input = await parseJson(request, shipmentStatusChangeSchema);

    const shipment = await db.shipment.findFirst({ where: { id, deletedAt: null } });
    if (!shipment) {
      throw new HttpError(404, "NOT_FOUND", "Shipment not found.");
    }

    assertValidShipmentTransition(shipment.status, input.status);

    const eventAt = input.eventAt ?? new Date();
    const description =
      input.description?.trim() ||
      `Status changed to ${SHIPMENT_STATUS_LABELS[input.status]}`;

    await db.$transaction(async (tx) => {
      await tx.shipment.update({
        where: { id },
        data: {
          status: input.status,
          ...(input.status === "PICKED_UP" ? { actualPickupAt: eventAt } : {}),
          ...(input.status === "DELIVERED" ? { actualDeliveryAt: eventAt } : {}),
        },
      });

      await tx.shipmentEvent.create({
        data: {
          shipmentId: id,
          status: input.status,
          eventAt,
          location: input.location ?? null,
          description,
          isCustomerVisible: input.isCustomerVisible,
          source: "STATUS_CHANGE",
          createdById: auth.user.id,
        },
      });
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.SHIPMENT_STATUS_CHANGED,
      resourceType: "Shipments",
      resourceId: id,
      metadata: { from: shipment.status, to: input.status, eventAt: eventAt.toISOString() },
      request,
    });

    const result = await getShipment(id);
    return Response.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
