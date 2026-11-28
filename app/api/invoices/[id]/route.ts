import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToMinor } from "@/lib/logistics-api";
import { invoiceUpdateSchema } from "@/lib/validation";
import { assertValidInvoiceTransition } from "@/lib/workflow-guards";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "finance.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, invoiceUpdateSchema);

    const invoice = await db.shipmentInvoice.findFirst({
      where: { id, deletedAt: null },
    });
    if (!invoice) throw new HttpError(404, "NOT_FOUND", "Invoice not found.");

    if (input.status && input.status !== invoice.status) {
      assertValidInvoiceTransition(invoice.status, input.status);
    }

    const totalMinor =
      input.total !== undefined ? (moneyToMinor(input.total) ?? invoice.totalMinor) : invoice.totalMinor;
    const paidMinor =
      input.paid !== undefined ? (moneyToMinor(input.paid) ?? invoice.paidMinor) : invoice.paidMinor;

    if (paidMinor > totalMinor) {
      throw new HttpError(409, "OVERPAYMENT", "Paid amount cannot exceed the invoice total.");
    }

    let status = input.status ?? invoice.status;
    if (input.paid !== undefined && !input.status && status !== "VOID" && status !== "DRAFT") {
      status = paidMinor >= totalMinor ? "PAID" : paidMinor > 0 ? "PARTIALLY_PAID" : status;
    }

    await db.$transaction(async (tx) => {
      await tx.shipmentInvoice.update({
        where: { id },
        data: {
          status,
          issueDate: input.issueDate,
          dueDate: input.dueDate,
          totalMinor,
          paidMinor,
          notes: input.notes,
        },
      });

      if (invoice.shipmentId && (input.status || input.paid !== undefined)) {
        await appendShipmentEvent(tx, {
          shipmentId: invoice.shipmentId,
          category: "FINANCE",
          description: `Invoice ${invoice.number} is now ${status.toLowerCase().replaceAll("_", " ")}`,
          referenceType: "ShipmentInvoice",
          referenceId: id,
          createdById: auth.user.id,
        });
        await refreshShipmentDimensions(tx, invoice.shipmentId);
      }
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_INVOICE,
      resourceType: "ShipmentInvoices",
      resourceId: id,
      metadata: { from: invoice.status, to: status, paidMinor, totalMinor },
      request,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
