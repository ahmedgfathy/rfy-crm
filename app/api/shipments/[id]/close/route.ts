import { handleApiError, HttpError } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadActiveShipment } from "@/lib/logistics-api";
import { assertFinancialCloseAllowed } from "@/lib/workflow-guards";
import {
  appendShipmentEvent,
  countOpenFinanceRecords,
  refreshShipmentDimensions,
} from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Closing a job is an explicit financial act. It is rejected while costs,
 * invoices, customs release or transport remain unresolved.
 */
export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "shipments.manage_status");
    const { id } = await ctx.params;
    const shipment = await loadActiveShipment(id);

    if (shipment.closedAt) {
      throw new HttpError(409, "ALREADY_CLOSED", "This job is already closed.");
    }

    const result = await db.$transaction(async (tx) => {
      const dimensions = await refreshShipmentDimensions(tx, id);
      if (!dimensions) {
        throw new HttpError(404, "NOT_FOUND", "Shipment not found.");
      }

      const open = await countOpenFinanceRecords(tx, id);
      assertFinancialCloseAllowed({
        financeStatus: dimensions.financeStatus,
        draftInvoices: open.draftInvoices,
        openInvoices: open.openInvoices,
        openCosts: open.openCosts,
        customsStatus: dimensions.customsStatus,
        openTransportOrders: open.openTransportOrders,
      });

      await tx.shipment.update({
        where: { id },
        data: { closedAt: new Date() },
      });

      await appendShipmentEvent(tx, {
        shipmentId: id,
        category: "FINANCE",
        description: "Job closed: all financial and operational records settled",
        referenceType: "Shipment",
        referenceId: id,
        createdById: auth.user.id,
      });

      return dimensions;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CLOSE_SHIPMENT,
      resourceType: "Shipments",
      resourceId: id,
      metadata: { financeStatus: result.financeStatus, customsStatus: result.customsStatus },
      request,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
