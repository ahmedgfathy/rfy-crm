import { handleApiError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateInvoiceNumber } from "@/lib/logistics";
import { loadActiveShipment, moneyToMinor } from "@/lib/logistics-api";
import { invoiceCreateSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "finance.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, invoiceCreateSchema);
    const shipment = await loadActiveShipment(id);

    if (input.direction === "RECEIVABLE" && !input.customerId) {
      // Customer invoices default to the shipment's customer.
      input.customerId = shipment.customerId;
    }

    const invoice = await db.$transaction(async (tx) => {
      const created = await tx.shipmentInvoice.create({
        data: {
          number: generateInvoiceNumber(input.direction),
          direction: input.direction,
          status: input.status,
          shipmentId: id,
          customerId: input.customerId ?? null,
          supplierId: input.supplierId ?? null,
          issueDate: input.issueDate ?? null,
          dueDate: input.dueDate ?? null,
          currency: input.currency,
          totalMinor: moneyToMinor(input.total) ?? 0,
          paidMinor: moneyToMinor(input.paid) ?? 0,
          notes: input.notes ?? null,
          createdById: auth.user.id,
        },
      });

      await appendShipmentEvent(tx, {
        shipmentId: id,
        category: "FINANCE",
        description: `${input.direction === "PAYABLE" ? "Payable" : "Customer"} invoice ${created.number} created (${input.currency} ${input.total.toLocaleString()})`,
        referenceType: "ShipmentInvoice",
        referenceId: created.id,
        createdById: auth.user.id,
      });

      await refreshShipmentDimensions(tx, id);
      return created;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_INVOICE,
      resourceType: "ShipmentInvoices",
      resourceId: invoice.id,
      metadata: { shipmentId: id, direction: invoice.direction, totalMinor: invoice.totalMinor },
      request,
    });

    return Response.json({ invoice }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
