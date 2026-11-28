import { handleApiError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadActiveShipment, moneyToMinor } from "@/lib/logistics-api";
import { revenueCreateSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "finance.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, revenueCreateSchema);
    await loadActiveShipment(id);

    const revenue = await db.$transaction(async (tx) => {
      const created = await tx.shipmentRevenue.create({
        data: {
          shipmentId: id,
          invoiceId: input.invoiceId ?? null,
          category: input.category,
          description: input.description ?? null,
          currency: input.currency,
          amountMinor: moneyToMinor(input.amount) ?? 0,
          fxRate: input.fxRate,
          taxMinor: moneyToMinor(input.tax) ?? 0,
          isEstimate: input.isEstimate,
          recognizedAt: input.recognizedAt ?? null,
          notes: input.notes ?? null,
        },
      });

      await appendShipmentEvent(tx, {
        shipmentId: id,
        category: "FINANCE",
        description: `${input.isEstimate ? "Estimated" : "Recognised"} revenue: ${input.category.replaceAll("_", " ").toLowerCase()} (${input.currency} ${input.amount.toLocaleString()})`,
        referenceType: "ShipmentRevenue",
        referenceId: created.id,
        createdById: auth.user.id,
      });

      await refreshShipmentDimensions(tx, id);
      return created;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_REVENUE,
      resourceType: "ShipmentRevenues",
      resourceId: revenue.id,
      metadata: { shipmentId: id, category: revenue.category, amountMinor: revenue.amountMinor },
      request,
    });

    return Response.json({ revenue }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
