import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { getShipment } from "@/lib/data/shipments";
import { db } from "@/lib/db";
import { toShipmentEventDto } from "@/lib/dto";
import { SHIPMENT_STATUS_LABELS } from "@/lib/logistics";
import { assertValidShipmentTransition } from "@/lib/shipment-status";
import { shipmentEventCreateSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/shipments/[id]/events">;

export async function GET(request: Request, ctx: Ctx) {
  try {
    await requireApiAuth(request, "tracking.view");
    const { id } = await ctx.params;
    const result = await getShipment(id);
    if (!result) {
      throw new HttpError(404, "NOT_FOUND", "Shipment not found.");
    }
    return Response.json({ data: result.events });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "tracking.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, shipmentEventCreateSchema);

    const shipment = await db.shipment.findFirst({ where: { id, deletedAt: null } });
    if (!shipment) {
      throw new HttpError(404, "NOT_FOUND", "Shipment not found.");
    }

    const nextStatus = input.status;
    const statusChanged = Boolean(nextStatus && nextStatus !== shipment.status);
    if (statusChanged && nextStatus) {
      assertValidShipmentTransition(shipment.status, nextStatus);
    }

    const eventAt = input.eventAt ?? new Date();

    const event = await db.$transaction(async (tx) => {
      if (statusChanged && nextStatus) {
        await tx.shipment.update({
          where: { id },
          data: {
            status: nextStatus,
            ...(nextStatus === "PICKED_UP" ? { actualPickupAt: eventAt } : {}),
            ...(nextStatus === "DELIVERED" ? { actualDeliveryAt: eventAt } : {}),
          },
        });
      }

      return tx.shipmentEvent.create({
        data: {
          shipmentId: id,
          category: input.category,
          status: nextStatus ?? null,
          eventAt,
          location: input.location ?? null,
          description: input.description,
          isCustomerVisible: input.isCustomerVisible,
          source: "MANUAL",
          createdById: auth.user.id,
        },
        include: { createdBy: { select: { email: true } } },
      });
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_TRACKING_EVENT,
      resourceType: "Shipments",
      resourceId: id,
      metadata: {
        eventId: event.id,
        status: nextStatus ?? null,
        statusChanged,
      },
      request,
    });

    if (statusChanged && nextStatus) {
      await recordAudit({
        userId: auth.user.id,
        action: AuditAction.SHIPMENT_STATUS_CHANGED,
        resourceType: "Shipments",
        resourceId: id,
        metadata: {
          from: shipment.status,
          to: nextStatus,
          via: "tracking_event",
          label: SHIPMENT_STATUS_LABELS[nextStatus],
        },
        request,
      });
    }

    return Response.json({ event: toShipmentEventDto(event) }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
