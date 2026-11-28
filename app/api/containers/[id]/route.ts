import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { containerUpdateSchema } from "@/lib/validation";
import { assertContainerReturnAllowed } from "@/lib/workflow-guards";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "freight.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, containerUpdateSchema);

    const container = await db.container.findUnique({ where: { id } });
    if (!container) {
      throw new HttpError(404, "NOT_FOUND", "Container not found.");
    }

    const nextStatus = input.status ?? container.status;
    const nextReturnedAt =
      input.emptyReturnedAt !== undefined ? input.emptyReturnedAt : container.emptyReturnedAt;

    if (nextStatus === "RETURNED") {
      assertContainerReturnAllowed({
        status: nextStatus,
        emptyReturnedAt: nextReturnedAt,
        number: container.number,
      });
    }

    const nextShipmentId =
      input.shipmentId !== undefined ? input.shipmentId : container.shipmentId;

    if (nextStatus !== "PLANNED" && !nextShipmentId && container.bookingId) {
      // A container can stay unassigned only while planned; assigning it to a
      // booking-level consolidation is allowed, but not to "no shipment" once
      // it is operationally in use.
      if (nextStatus === "ASSIGNED" || nextStatus === "LOADED" || nextStatus === "GATE_OUT") {
        throw new HttpError(
          409,
          "CONTAINER_ASSIGNMENT_REQUIRED",
          "Assign the container to a shipment before moving it into operational use.",
        );
      }
    }

    await db.$transaction(async (tx) => {
      if (
        input.shipmentId &&
        input.shipmentId !== container.shipmentId
      ) {
        const shipment = await tx.shipment.findFirst({
          where: { id: input.shipmentId, deletedAt: null },
          select: { id: true, freightBookingId: true },
        });
        if (!shipment) {
          throw new HttpError(400, "INVALID_SHIPMENT", "The selected shipment does not exist.");
        }
        if (shipment.freightBookingId !== container.bookingId) {
          await tx.shipment.update({
            where: { id: shipment.id },
            data: { freightBookingId: container.bookingId },
          });
        }
      }

      await tx.container.update({
        where: { id },
        data: {
          sealNumber: input.sealNumber,
          type: input.type,
          status: input.status,
          shipmentId: input.shipmentId,
          grossWeightKg: input.grossWeightKg,
          tareWeightKg: input.tareWeightKg,
          gateOutAt: input.gateOutAt,
          emptyReturnDueAt: input.emptyReturnDueAt,
          emptyReturnedAt: input.emptyReturnedAt,
          notes: input.notes,
        },
      });

      for (const shipmentId of new Set(
        [container.shipmentId, nextShipmentId].filter((value): value is string => Boolean(value)),
      )) {
        await appendShipmentEvent(tx, {
          shipmentId,
          category: "FREIGHT",
          status: input.status ?? container.status,
          description: `Container ${container.number} ${
            input.status
              ? `moved to ${input.status.replaceAll("_", " ").toLowerCase()}`
              : "updated"
          }`,
          referenceType: "Container",
          referenceId: id,
          createdById: auth.user.id,
        });
        await refreshShipmentDimensions(tx, shipmentId);
      }
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_CONTAINER,
      resourceType: "Containers",
      resourceId: id,
      metadata: { number: container.number, from: container.status, to: nextStatus },
      request,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
