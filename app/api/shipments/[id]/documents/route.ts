import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadActiveShipment } from "@/lib/logistics-api";
import { documentCreateSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Document records carry metadata plus a storage reference. Binary upload is
 * intentionally not exposed here: files must be served through an authorised
 * route, never from a public directory.
 */
export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "documents.upload");
    const { id } = await ctx.params;
    const input = await parseJson(request, documentCreateSchema);
    await loadActiveShipment(id);

    if (input.customsCaseId) {
      const customsCase = await db.customsClearanceCase.findFirst({
        where: { id: input.customsCaseId, shipmentId: id, deletedAt: null },
        select: { id: true },
      });
      if (!customsCase) {
        throw new HttpError(400, "INVALID_CUSTOMS_CASE", "The customs case does not belong to this shipment.");
      }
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

    const document = await db.$transaction(async (tx) => {
      const created = await tx.shipmentDocument.create({
        data: {
          shipmentId: id,
          type: input.type,
          reference: input.reference ?? null,
          issueDate: input.issueDate ?? null,
          expiryDate: input.expiryDate ?? null,
          validationStatus: input.validationStatus,
          fileReference: input.fileReference ?? null,
          customsCaseId: input.customsCaseId ?? null,
          transportOrderId: input.transportOrderId ?? null,
          notes: input.notes ?? null,
          uploadedById: auth.user.id,
        },
      });

      await appendShipmentEvent(tx, {
        shipmentId: id,
        category: "DOCUMENTS",
        description: `Document added: ${input.type.replaceAll("_", " ").toLowerCase()}`,
        referenceType: "ShipmentDocument",
        referenceId: created.id,
        createdById: auth.user.id,
      });

      await refreshShipmentDimensions(tx, id);
      return created;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_DOCUMENT,
      resourceType: "ShipmentDocuments",
      resourceId: document.id,
      metadata: { shipmentId: id, type: document.type, validationStatus: document.validationStatus },
      request,
    });

    return Response.json({ document }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
