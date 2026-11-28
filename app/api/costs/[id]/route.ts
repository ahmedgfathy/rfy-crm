import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToMinor } from "@/lib/logistics-api";
import { costUpdateSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "finance.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, costUpdateSchema);

    const cost = await db.shipmentCost.findFirst({ where: { id, deletedAt: null } });
    if (!cost) throw new HttpError(404, "NOT_FOUND", "Cost record not found.");

    await db.$transaction(async (tx) => {
      await tx.shipmentCost.update({
        where: { id },
        data: {
          category: input.category,
          description: input.description,
          amountMinor:
            input.amount !== undefined ? (moneyToMinor(input.amount) ?? undefined) : undefined,
          currency: input.currency,
          fxRate: input.fxRate,
          taxMinor:
            input.tax !== undefined ? (moneyToMinor(input.tax) ?? undefined) : undefined,
          isEstimate: input.isEstimate,
          paymentStatus: input.paymentStatus,
          paymentReference: input.paymentReference,
          invoiceId: input.invoiceId,
          incurredAt: input.incurredAt,
          notes: input.notes,
        },
      });

      if (input.paymentStatus && input.paymentStatus !== cost.paymentStatus) {
        await appendShipmentEvent(tx, {
          shipmentId: cost.shipmentId,
          category: "FINANCE",
          description: `Cost ${cost.category.replaceAll("_", " ").toLowerCase()} marked ${input.paymentStatus.toLowerCase().replaceAll("_", " ")}`,
          referenceType: "ShipmentCost",
          referenceId: id,
          createdById: auth.user.id,
        });
      }

      await refreshShipmentDimensions(tx, cost.shipmentId);
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_COST,
      resourceType: "ShipmentCosts",
      resourceId: id,
      metadata: { fields: Object.keys(input) },
      request,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "finance.manage");
    const { id } = await ctx.params;
    const cost = await db.shipmentCost.findFirst({ where: { id, deletedAt: null } });
    if (!cost) throw new HttpError(404, "NOT_FOUND", "Cost record not found.");

    await db.$transaction(async (tx) => {
      await tx.shipmentCost.update({ where: { id }, data: { deletedAt: new Date() } });
      await refreshShipmentDimensions(tx, cost.shipmentId);
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.DELETE_COST,
      resourceType: "ShipmentCosts",
      resourceId: id,
      metadata: { shipmentId: cost.shipmentId, softDelete: true },
      request,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
