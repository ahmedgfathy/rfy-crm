import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadActiveTransportOrder } from "@/lib/logistics-api";
import { deliveryProofSchema } from "@/lib/validation";
import { assertTransportDeliveryAllowed } from "@/lib/workflow-guards";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

/** Delivery proof is the evidence that closes a trip; it is never implied. */
export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "transport.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, deliveryProofSchema);
    const order = await loadActiveTransportOrder(id);

    if (order.status === "CANCELLED") {
      throw new HttpError(409, "ORDER_CANCELLED", "A cancelled trip cannot receive a proof of delivery.");
    }

    const receivedAt = input.receivedAt ?? new Date();

    await db.$transaction(async (tx) => {
      await tx.deliveryProof.upsert({
        where: { orderId: id },
        create: {
          orderId: id,
          receivedByName: input.receivedByName,
          receivedAt,
          condition: input.condition,
          fileReference: input.fileReference ?? null,
          notes: input.notes ?? null,
          createdById: auth.user.id,
        },
        update: {
          receivedByName: input.receivedByName,
          receivedAt,
          condition: input.condition,
          fileReference: input.fileReference ?? null,
          notes: input.notes ?? null,
        },
      });

      // A proof received on an arrived trip completes the delivery step.
      if (order.status === "ARRIVED") {
        assertTransportDeliveryAllowed({
          hasProof: true,
          deliveryException: null,
          exceptionDocumentedBy: null,
        });
        await tx.transportOrder.update({
          where: { id },
          data: { status: "DELIVERED", deliveredAt: receivedAt },
        });
        if (order.shipmentId) {
          await tx.shipment.update({
            where: { id: order.shipmentId },
            data: { actualDeliveryAt: receivedAt },
          });
        }
      }

      if (order.shipmentId) {
        await appendShipmentEvent(tx, {
          shipmentId: order.shipmentId,
          category: "TRANSPORT",
          status: order.status === "ARRIVED" ? "DELIVERED" : null,
          description: `Proof of delivery recorded for ${order.reference} (${input.condition.toLowerCase().replaceAll("_", " ")})`,
          location: order.deliveryLocation,
          referenceType: "TransportOrder",
          referenceId: id,
          createdById: auth.user.id,
          isCustomerVisible: true,
        });
        await refreshShipmentDimensions(tx, order.shipmentId);
      }
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.RECORD_DELIVERY_PROOF,
      resourceType: "TransportOrders",
      resourceId: id,
      metadata: { condition: input.condition, receivedByName: input.receivedByName },
      request,
    });

    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
