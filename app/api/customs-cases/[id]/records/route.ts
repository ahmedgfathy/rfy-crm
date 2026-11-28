import { z } from "zod";
import { handleApiError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadActiveCustomsCase, moneyToMinor } from "@/lib/logistics-api";
import {
  customsInspectionSchema,
  customsPaymentSchema,
  customsProcedureSchema,
} from "@/lib/validation";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";

type Ctx = { params: Promise<{ id: string }> };

const recordSchema = z.discriminatedUnion("recordType", [
  z.object({ recordType: z.literal("PROCEDURE"), ...customsProcedureSchema.shape }),
  z.object({ recordType: z.literal("INSPECTION"), ...customsInspectionSchema.shape }),
  z.object({ recordType: z.literal("PAYMENT"), ...customsPaymentSchema.shape }),
]);

/**
 * Customs sub-records: procedure stage progress, inspections and duty/tax
 * payments. Amounts are recorded as assessed, never calculated from a fixed
 * percentage, and every record carries its own reference and reviewer.
 */
export async function POST(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "customs.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, recordSchema);
    const record = await loadActiveCustomsCase(id);

    await db.$transaction(async (tx) => {
      if (input.recordType === "PROCEDURE") {
        await tx.customsProcedure.upsert({
          where: { caseId_stage: { caseId: id, stage: input.stage } },
          create: {
            caseId: id,
            stage: input.stage,
            status: input.status,
            authority: input.authority ?? null,
            notes: input.notes ?? null,
            startedAt: input.startedAt ?? (input.status === "IN_PROGRESS" ? new Date() : null),
            completedAt: input.completedAt ?? null,
            completedById: input.status === "COMPLETED" ? auth.user.id : null,
          },
          update: {
            status: input.status,
            authority: input.authority ?? null,
            notes: input.notes ?? null,
            startedAt: input.startedAt ?? undefined,
            completedAt:
              input.completedAt ?? (input.status === "COMPLETED" ? new Date() : null),
            completedById: input.status === "COMPLETED" ? auth.user.id : null,
          },
        });
      }

      if (input.recordType === "INSPECTION") {
        await tx.customsInspection.create({
          data: {
            caseId: id,
            authority: input.authority,
            status: input.status,
            requestedAt: input.requestedAt ?? null,
            scheduledAt: input.scheduledAt ?? null,
            inspectedAt: input.inspectedAt ?? null,
            result: input.result ?? null,
            sampleReference: input.sampleReference ?? null,
            reportReference: input.reportReference ?? null,
            notes: input.notes ?? null,
          },
        });
      }

      if (input.recordType === "PAYMENT") {
        await tx.customsPayment.create({
          data: {
            caseId: id,
            kind: input.kind,
            reference: input.reference ?? null,
            receiptReference: input.receiptReference ?? null,
            amountMinor: moneyToMinor(input.amount) ?? 0,
            currency: input.currency,
            paidAt: input.paidAt ?? null,
            paidTo: input.paidTo ?? null,
            notes: input.notes ?? null,
          },
        });
      }

      await appendShipmentEvent(tx, {
        shipmentId: record.shipmentId,
        category: "CUSTOMS",
        description:
          input.recordType === "PROCEDURE"
            ? `Customs procedure ${input.stage} marked ${input.status.toLowerCase()}`
            : input.recordType === "INSPECTION"
              ? `Customs inspection recorded (${input.authority}, ${input.status.toLowerCase()})`
              : `Customs payment recorded (${input.currency} ${input.amount.toLocaleString()})`,
        referenceType: "CustomsClearanceCase",
        referenceId: id,
        createdById: auth.user.id,
      });

      await refreshShipmentDimensions(tx, record.shipmentId);
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.ADD_CUSTOMS_RECORD,
      resourceType: "CustomsClearanceCases",
      resourceId: id,
      metadata: { kind: input.recordType },
      request,
    });

    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
