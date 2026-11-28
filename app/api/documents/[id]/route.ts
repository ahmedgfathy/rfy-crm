import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { documentUpdateSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

async function loadDocument(id: string) {
  const document = await db.shipmentDocument.findFirst({
    where: { id, deletedAt: null },
  });
  if (!document) {
    throw new HttpError(404, "NOT_FOUND", "Document not found.");
  }
  return document;
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "documents.upload");
    const { id } = await ctx.params;
    const input = await parseJson(request, documentUpdateSchema);
    const document = await loadDocument(id);

    await db.$transaction(async (tx) => {
      await tx.shipmentDocument.update({
        where: { id },
        data: {
          reference: input.reference,
          issueDate: input.issueDate,
          expiryDate: input.expiryDate,
          validationStatus: input.validationStatus,
          fileReference: input.fileReference,
          notes: input.notes,
        },
      });

      if (input.validationStatus) {
        await appendShipmentEvent(tx, {
          shipmentId: document.shipmentId,
          category: "DOCUMENTS",
          description: `${document.type.replaceAll("_", " ").toLowerCase()} marked ${input.validationStatus.toLowerCase()}`,
          referenceType: "ShipmentDocument",
          referenceId: id,
          createdById: auth.user.id,
        });
      }

      await refreshShipmentDimensions(tx, document.shipmentId);
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_DOCUMENT,
      resourceType: "ShipmentDocuments",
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
    const auth = await requireApiAuth(request, "documents.delete");
    const { id } = await ctx.params;
    const document = await loadDocument(id);

    await db.$transaction(async (tx) => {
      await tx.shipmentDocument.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
      await refreshShipmentDimensions(tx, document.shipmentId);
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.DELETE_DOCUMENT,
      resourceType: "ShipmentDocuments",
      resourceId: id,
      metadata: { shipmentId: document.shipmentId, type: document.type, softDelete: true },
      request,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
