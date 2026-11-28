import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { CUSTOMS_PROCEDURE_STAGES, generateCustomsCaseReference } from "@/lib/logistics";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { loadActiveShipment } from "@/lib/logistics-api";
import { customsCaseCreateSchema } from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Creates the independent customs clearance case for a shipment. The stage
 * checklist is seeded so the broker and operations team work from the same
 * sequence; requirements themselves stay configurable per commodity.
 */
export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "customs.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, customsCaseCreateSchema);
    const shipment = await loadActiveShipment(id);

    await assertSupplierExists(input.brokerId);

    const existing = await db.customsClearanceCase.findUnique({ where: { shipmentId: id } });
    if (existing) {
      throw new HttpError(
        409,
        "CUSTOMS_CASE_EXISTS",
        "This shipment already has a customs clearance case.",
        { id: existing.id },
      );
    }

    const created = await db.$transaction(async (tx) => {
      const record = await tx.customsClearanceCase.create({
        data: {
          reference: generateCustomsCaseReference(),
          shipmentId: id,
          type: input.type,
          status: "PRE_CLEARANCE",
          brokerId: input.brokerId ?? shipment.customsBrokerId ?? null,
          customsOffice: input.customsOffice ?? null,
          declarationNumber: input.declarationNumber ?? null,
          acidNumber: input.acidNumber ?? shipment.acidNumber ?? null,
          ucReference: input.ucReference ?? shipment.ucReference ?? null,
          hsCode: input.hsCode ?? shipment.hsCode ?? null,
          notes: input.notes ?? null,
          createdById: auth.user.id,
          procedures: {
            create: CUSTOMS_PROCEDURE_STAGES.map((stage) => ({
              stage,
              status: "PENDING",
            })),
          },
        },
      });

      await appendShipmentEvent(tx, {
        shipmentId: id,
        category: "CUSTOMS",
        status: "PRE_CLEARANCE",
        description: `Customs clearance case ${record.reference} opened`,
        referenceType: "CustomsClearanceCase",
        referenceId: record.id,
        createdById: auth.user.id,
      });

      await refreshShipmentDimensions(tx, id);
      return record;
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_CUSTOMS_CASE,
      resourceType: "CustomsClearanceCases",
      resourceId: created.id,
      metadata: { shipmentId: id, type: created.type },
      request,
    });

    return Response.json({ customsCase: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
