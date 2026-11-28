import { handleApiError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadActiveBooking } from "@/lib/logistics-api";
import { containerCreateSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Containers belong to the freight booking (the master movement), not to a
 * single customer shipment, so LCL consolidation can share a container.
 */
export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "freight.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, containerCreateSchema);
    const booking = await loadActiveBooking(id);

    const container = await db.$transaction(async (tx) => {
      let shipmentId = input.shipmentId ?? null;

      if (shipmentId) {
        const shipment = await tx.shipment.findFirst({
          where: { id: shipmentId, deletedAt: null },
          select: { id: true, freightBookingId: true },
        });
        if (!shipment) {
          shipmentId = null;
        } else if (shipment.freightBookingId !== id) {
          await tx.shipment.update({
            where: { id: shipment.id },
            data: { freightBookingId: id },
          });
        }
      }

      const created = await tx.container.create({
        data: {
          bookingId: id,
          shipmentId,
          number: input.number.trim().toUpperCase(),
          sealNumber: input.sealNumber ?? null,
          type: input.type,
          status: input.status,
          grossWeightKg: input.grossWeightKg ?? null,
          tareWeightKg: input.tareWeightKg ?? null,
          emptyReturnDueAt: input.emptyReturnDueAt ?? null,
          notes: input.notes ?? null,
        },
      });

      for (const linked of booking.shipments) {
        await appendShipmentEvent(tx, {
          shipmentId: linked.id,
          category: "FREIGHT",
          description: `Container ${created.number} added to booking ${booking.reference}`,
          referenceType: "Container",
          referenceId: created.id,
          createdById: auth.user.id,
        });
      }

      if (shipmentId) await refreshShipmentDimensions(tx, shipmentId);
      return created;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_CONTAINER,
      resourceType: "Containers",
      resourceId: container.id,
      metadata: { bookingId: id, number: container.number, type: container.type },
      request,
    });

    return Response.json({ container }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
