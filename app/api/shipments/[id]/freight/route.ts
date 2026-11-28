import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateFreightBookingReference } from "@/lib/logistics";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { loadActiveShipment } from "@/lib/logistics-api";
import { freightBookingSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Attaches an international freight booking to a shipment. Sea LCL keeps one
 * master booking shared by several house shipments; attaching a second shipment
 * to an existing booking is done from that shipment's own workspace.
 */
export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "freight.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, freightBookingSchema);

    const shipment = await loadActiveShipment(id);

    await Promise.all([
      assertSupplierExists(input.carrierId),
      assertSupplierExists(input.forwarderId),
    ]);

    const booking = await db.$transaction(async (tx) => {
      const data = {
        mode: input.mode,
        direction: input.direction,
        carrierId: input.carrierId ?? null,
        forwarderId: input.forwarderId ?? null,
        bookingNumber: input.bookingNumber ?? null,
        masterBlNumber: input.masterBlNumber ?? null,
        houseBlNumber: input.houseBlNumber ?? null,
        awbNumber: input.awbNumber ?? null,
        vessel: input.vessel ?? null,
        voyage: input.voyage ?? null,
        flightNumber: input.flightNumber ?? null,
        portOfLoading: input.portOfLoading ?? null,
        portOfDischarge: input.portOfDischarge ?? null,
        terminal: input.terminal ?? null,
        etd: input.etd ?? null,
        eta: input.eta ?? null,
        atd: input.atd ?? null,
        ata: input.ata ?? null,
        notes: input.notes ?? null,
      };

      const existing = shipment.freightBookingId
        ? await tx.freightBooking.findUnique({ where: { id: shipment.freightBookingId } })
        : null;

      const saved = existing
        ? await tx.freightBooking.update({
            where: { id: existing.id },
            data: { ...data, status: existing.status },
          })
        : await tx.freightBooking.create({
            data: { ...data, reference: generateFreightBookingReference() },
          });

      if (shipment.freightBookingId !== saved.id) {
        await tx.shipment.update({
          where: { id },
          data: { freightBookingId: saved.id },
        });
      }

      await appendShipmentEvent(tx, {
        shipmentId: id,
        category: "FREIGHT",
        status: saved.status,
        description: existing
          ? `Freight booking ${saved.reference} updated`
          : `Freight booking ${saved.reference} created (${saved.mode})`,
        referenceType: "FreightBooking",
        referenceId: saved.id,
        createdById: auth.user.id,
      });

      await refreshShipmentDimensions(tx, id);
      return saved;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_FREIGHT_BOOKING,
      resourceType: "FreightBookings",
      resourceId: booking.id,
      metadata: { shipmentId: id, mode: booking.mode, status: booking.status },
      request,
    });

    return Response.json({ booking }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(request: Request, ctx: Ctx) {
  try {
    await requireApiAuth(request, "freight.view");
    const { id } = await ctx.params;
    const shipment = await loadActiveShipment(id);
    if (!shipment.freightBookingId) {
      throw new HttpError(404, "NOT_FOUND", "This shipment has no freight booking yet.");
    }
    const booking = await db.freightBooking.findUnique({
      where: { id: shipment.freightBookingId },
      include: { containers: true, carrier: true, forwarder: true },
    });
    return Response.json({ booking });
  } catch (error) {
    return handleApiError(error);
  }
}
