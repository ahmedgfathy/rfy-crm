import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { loadActiveShipment, moneyToMinor } from "@/lib/logistics-api";
import { costCreateSchema } from "@/lib/validation";
import { allocationIsValid } from "@/lib/workflow";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "finance.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, costCreateSchema);
    const shipment = await loadActiveShipment(id);

    await assertSupplierExists(input.vendorId);

    if (input.bookingId && shipment.freightBookingId !== input.bookingId) {
      throw new HttpError(400, "INVALID_BOOKING", "The booking does not belong to this shipment.");
    }

    if (input.transportOrderId) {
      const order = await db.transportOrder.findFirst({
        where: { id: input.transportOrderId, shipmentId: id, deletedAt: null },
        select: { id: true },
      });
      if (!order) {
        throw new HttpError(400, "INVALID_TRANSPORT_ORDER", "The transport order does not belong to this shipment.");
      }
    }

    let sharedCost = null;
    if (input.sharedCostId) {
      sharedCost = await db.shipmentCost.findFirst({
        where: { id: input.sharedCostId, deletedAt: null },
        select: { id: true, bookingId: true, allocations: { select: { allocationSharePct: true } } },
      });
      if (!sharedCost) {
        throw new HttpError(400, "INVALID_SHARED_COST", "The shared cost does not exist.");
      }
      if (!input.allocationSharePct) {
        throw new HttpError(400, "ALLOCATION_REQUIRED", "Record the allocation share for a shared cost.");
      }
      const shares = sharedCost.allocations
        .map((entry) => entry.allocationSharePct ?? 0)
        .filter((share) => share > 0);
      if (!allocationIsValid({ sharePct: input.allocationSharePct, existingShares: shares })) {
        throw new HttpError(
          409,
          "ALLOCATION_EXCEEDS_SOURCE",
          "Allocated shares cannot exceed 100% of the shared cost.",
          { allocated: shares.reduce((sum, share) => sum + share, 0) },
        );
      }
    }

    const cost = await db.$transaction(async (tx) => {
      const created = await tx.shipmentCost.create({
        data: {
          shipmentId: id,
          bookingId: input.bookingId ?? shipment.freightBookingId ?? null,
          transportOrderId: input.transportOrderId ?? null,
          invoiceId: input.invoiceId ?? null,
          vendorId: input.vendorId ?? null,
          category: input.category,
          description: input.description ?? null,
          currency: input.currency,
          amountMinor: moneyToMinor(input.amount) ?? 0,
          fxRate: input.fxRate,
          taxMinor: moneyToMinor(input.tax) ?? 0,
          isEstimate: input.isEstimate,
          paymentStatus: input.paymentStatus,
          paymentReference: input.paymentReference ?? null,
          sharedCostId: input.sharedCostId ?? null,
          allocationSharePct: input.allocationSharePct ?? null,
          incurredAt: input.incurredAt ?? null,
          notes: input.notes ?? null,
          createdById: auth.user.id,
        },
      });

      await appendShipmentEvent(tx, {
        shipmentId: id,
        category: "FINANCE",
        description: `${input.isEstimate ? "Estimated" : "Actual"} cost recorded: ${input.category.replaceAll("_", " ").toLowerCase()} (${input.currency} ${input.amount.toLocaleString()})`,
        referenceType: "ShipmentCost",
        referenceId: created.id,
        createdById: auth.user.id,
      });

      await refreshShipmentDimensions(tx, id);
      return created;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_COST,
      resourceType: "ShipmentCosts",
      resourceId: cost.id,
      metadata: {
        shipmentId: id,
        category: cost.category,
        amountMinor: cost.amountMinor,
        isEstimate: cost.isEstimate,
      },
      request,
    });

    return Response.json({ cost }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
