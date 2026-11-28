import { handleApiError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateTransportOrderReference } from "@/lib/logistics";
import {
  assertDriverAssignable,
  assertVehicleAssignable,
  loadActiveShipment,
} from "@/lib/logistics-api";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { transportOrderCreateSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "transport.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, transportOrderCreateSchema);
    const shipment = await loadActiveShipment(id);

    await Promise.all([
      assertSupplierExists(input.transportCompanyId),
      assertVehicleAssignable(input.vehicleId),
      assertDriverAssignable(input.driverId),
    ]);

    const order = await db.$transaction(async (tx) => {
      const status =
        input.vehicleId && input.driverId ? "ASSIGNED" : "PENDING_ASSIGNMENT";

      const created = await tx.transportOrder.create({
        data: {
          reference: generateTransportOrderReference(),
          shipmentId: id,
          status,
          serviceType: input.serviceType,
          transportCompanyId: input.transportCompanyId ?? null,
          vehicleId: input.vehicleId ?? null,
          driverId: input.driverId ?? null,
          containerId: input.containerId ?? null,
          pickupLocation: input.pickupLocation,
          deliveryLocation: input.deliveryLocation,
          cargoDescription: input.cargoDescription ?? shipment.cargoDescription ?? null,
          weightKg: input.weightKg ?? null,
          containerReturnDueAt: input.containerReturnDueAt ?? null,
          notes: input.notes ?? null,
          createdById: auth.user.id,
          stops: {
            create: input.stops.map((stop, index) => ({
              sequence: index + 1,
              type: stop.type,
              location: stop.location,
              plannedAt: stop.plannedAt ?? null,
              notes: stop.notes ?? null,
            })),
          },
        },
      });

      await appendShipmentEvent(tx, {
        shipmentId: id,
        category: "TRANSPORT",
        status: created.status,
        description: `Transport order ${created.reference} created for ${created.pickupLocation} → ${created.deliveryLocation}`,
        referenceType: "TransportOrder",
        referenceId: created.id,
        createdById: auth.user.id,
      });

      await refreshShipmentDimensions(tx, id);
      return created;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_TRANSPORT_ORDER,
      resourceType: "TransportOrders",
      resourceId: order.id,
      metadata: { shipmentId: id, status: order.status },
      request,
    });

    return Response.json({ transportOrder: order }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
