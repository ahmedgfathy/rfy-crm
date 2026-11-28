import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { TRANSPORT_STATUS_LABELS } from "@/lib/logistics";
import {
  assertDriverAssignable,
  assertVehicleAssignable,
  loadActiveTransportOrder,
} from "@/lib/logistics-api";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { transportOrderUpdateSchema } from "@/lib/validation";
import {
  assertTransportDeliveryAllowed,
  assertValidTransportTransition,
} from "@/lib/workflow-guards";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "transport.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, transportOrderUpdateSchema);
    const order = await loadActiveTransportOrder(id);

    await Promise.all([
      assertSupplierExists(input.transportCompanyId),
      assertVehicleAssignable(input.vehicleId),
      assertDriverAssignable(input.driverId),
    ]);

    if (input.status) {
      assertValidTransportTransition(order.status, input.status);
    }

    if (input.status === "DELIVERED" || input.status === "COMPLETED") {
      assertTransportDeliveryAllowed({
        hasProof: Boolean(order.proof),
        deliveryException: input.deliveryException ?? order.deliveryException,
        exceptionDocumentedBy:
          input.exceptionDocumentedBy ?? order.exceptionDocumentedBy,
      });
    }

    if (input.status === "COMPLETED" && !order.deliveredAt && !input.deliveredAt) {
      throw new HttpError(
        409,
        "DELIVERY_NOT_RECORDED",
        "Complete the trip only after the delivery itself is recorded.",
      );
    }

    const now = new Date();
    const containerId = input.containerId ?? order.containerId;
    const returnedAt = input.emptyContainerReturnedAt;

    await db.$transaction(async (tx) => {
      await tx.transportOrder.update({
        where: { id },
        data: {
          status: input.status,
          transportCompanyId: input.transportCompanyId,
          vehicleId: input.vehicleId,
          driverId: input.driverId,
          containerId: input.containerId,
          pickupLocation: input.pickupLocation,
          deliveryLocation: input.deliveryLocation,
          cargoDescription: input.cargoDescription,
          weightKg: input.weightKg,
          dispatchAt: input.dispatchAt,
          pickupAt: input.pickupAt,
          arrivalAt: input.arrivalAt,
          deliveredAt: input.deliveredAt,
          delayReason: input.delayReason,
          deliveryException: input.deliveryException,
          exceptionDocumentedBy: input.exceptionDocumentedBy,
          containerReturnDueAt: input.containerReturnDueAt,
          emptyContainerReturnedAt: input.emptyContainerReturnedAt,
          notes: input.notes,
          ...(input.status === "DISPATCHED" && !input.dispatchAt ? { dispatchAt: now } : {}),
          ...(input.status === "PICKED_UP" && !input.pickupAt ? { pickupAt: now } : {}),
          ...(input.status === "ARRIVED" && !input.arrivalAt ? { arrivalAt: now } : {}),
          ...(input.status === "DELIVERED" && !input.deliveredAt
            ? { deliveredAt: now }
            : {}),
        },
      });

      if (order.shipmentId) {
        await appendShipmentEvent(tx, {
          shipmentId: order.shipmentId,
          category: "TRANSPORT",
          status: input.status ?? order.status,
          description: input.status
            ? `Transport ${order.reference}: ${TRANSPORT_STATUS_LABELS[input.status]}`
            : `Transport ${order.reference} updated`,
          location: input.deliveryLocation ?? order.deliveryLocation,
          referenceType: "TransportOrder",
          referenceId: id,
          createdById: auth.user.id,
        });

        if (input.status === "DELIVERED") {
          await tx.shipment.update({
            where: { id: order.shipmentId },
            data: { actualDeliveryAt: input.deliveredAt ?? now },
          });
        }

        await refreshShipmentDimensions(tx, order.shipmentId);
      }

      if (returnedAt && containerId) {
        await tx.container.update({
          where: { id: containerId },
          data: { emptyReturnedAt: returnedAt, status: "RETURNED" },
        });
      }
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_TRANSPORT_ORDER,
      resourceType: "TransportOrders",
      resourceId: id,
      metadata: {
        from: order.status,
        to: input.status ?? order.status,
        fields: Object.keys(input),
      },
      request,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
