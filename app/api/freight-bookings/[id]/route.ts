import { handleApiError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { loadActiveBooking } from "@/lib/logistics-api";
import { freightBookingUpdateSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";
import { assertValidFreightBookingTransition } from "@/lib/workflow-guards";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "freight.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, freightBookingUpdateSchema);
    const booking = await loadActiveBooking(id);

    await Promise.all([
      assertSupplierExists(input.carrierId),
      assertSupplierExists(input.forwarderId),
    ]);

    if (input.status) {
      assertValidFreightBookingTransition(booking.status, input.status);
    }

    const now = new Date();
    await db.$transaction(async (tx) => {
      await tx.freightBooking.update({
        where: { id },
        data: {
          status: input.status,
          carrierId: input.carrierId,
          forwarderId: input.forwarderId,
          bookingNumber: input.bookingNumber,
          masterBlNumber: input.masterBlNumber,
          houseBlNumber: input.houseBlNumber,
          awbNumber: input.awbNumber,
          vessel: input.vessel,
          voyage: input.voyage,
          flightNumber: input.flightNumber,
          portOfLoading: input.portOfLoading,
          portOfDischarge: input.portOfDischarge,
          terminal: input.terminal,
          etd: input.etd,
          eta: input.eta,
          atd: input.atd,
          ata: input.ata,
          notes: input.notes,
          ...(input.status === "IN_TRANSIT" && !input.atd ? { atd: now } : {}),
          ...(input.status === "ARRIVED" && !input.ata ? { ata: now } : {}),
        },
      });

      for (const linked of booking.shipments) {
        await appendShipmentEvent(tx, {
          shipmentId: linked.id,
          category: "FREIGHT",
          status: input.status ?? booking.status,
          description: input.status
            ? `Freight booking ${booking.reference} moved to ${input.status.replaceAll("_", " ").toLowerCase()}`
            : `Freight booking ${booking.reference} updated`,
          location: input.portOfDischarge ?? booking.portOfDischarge ?? null,
          referenceType: "FreightBooking",
          referenceId: id,
          createdById: auth.user.id,
        });
        await refreshShipmentDimensions(tx, linked.id);
      }
    });

    await recordAudit({
      userId: auth.user.id,
      action: input.status
        ? AuditAction.UPDATE_FREIGHT_BOOKING
        : AuditAction.UPDATE_FREIGHT_BOOKING,
      resourceType: "FreightBookings",
      resourceId: id,
      metadata: {
        from: booking.status,
        to: input.status ?? booking.status,
        fields: Object.keys(input),
      },
      request,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
