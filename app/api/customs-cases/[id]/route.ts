import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  CUSTOMS_STATUS_LABELS,
  type CustomsStatus,
} from "@/lib/logistics";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { loadActiveCustomsCase, moneyToMinor } from "@/lib/logistics-api";
import { customsCaseUpdateSchema } from "@/lib/validation";
import {
  assertCustomsReleaseReady,
  assertCustomsWithdrawalReady,
  assertValidCustomsTransition,
} from "@/lib/workflow-guards";
import { appendShipmentEvent, refreshShipmentDimensions } from "@/lib/workflow-sync";
import {
  CUSTOMS_PROCEDURE_STAGES,
  type CustomsProcedureStage,
} from "@/lib/logistics";

type Ctx = { params: Promise<{ id: string }> };

const STATUS_TO_STAGE: Partial<Record<CustomsStatus, CustomsProcedureStage>> = {
  PRE_CLEARANCE: "DOCUMENT_REVIEW",
  CLASSIFICATION: "CLASSIFICATION",
  DECLARATION: "DECLARATION_REGISTRATION",
  REGULATORY_APPROVALS: "REGULATORY_APPROVAL",
  INSPECTION: "INSPECTION",
  VALUATION: "VALUATION",
  PAYMENT: "PAYMENT",
  RELEASED: "RELEASE_AUTHORIZATION",
  WITHDRAWN: "PORT_WITHDRAWAL",
};

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "customs.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, customsCaseUpdateSchema);
    const record = await loadActiveCustomsCase(id);

    await assertSupplierExists(input.brokerId);

    const declarationNumber =
      input.declarationNumber !== undefined
        ? input.declarationNumber
        : record.declarationNumber;
    const valuationAmountMinor =
      input.valuationAmount !== undefined
        ? moneyToMinor(input.valuationAmount)
        : record.valuationAmountMinor;
    const releasePermitReference =
      input.releasePermitReference !== undefined
        ? input.releasePermitReference
        : record.releasePermitReference;

    let nextStatus = record.status;
    if (input.status) {
      assertValidCustomsTransition(record.status, input.status);
      nextStatus = input.status;
    }

    if (input.status === "DECLARATION" && !declarationNumber) {
      throw new HttpError(
        409,
        "DECLARATION_NUMBER_REQUIRED",
        "Register the customs declaration number before moving to the declaration stage.",
      );
    }

    if (input.status === "PAYMENT" && valuationAmountMinor === null) {
      throw new HttpError(
        409,
        "VALUATION_REQUIRED",
        "Record the customs valuation before moving to payment.",
      );
    }

    if (input.status === "RELEASED") {
      const pendingInspections = await db.customsInspection.count({
        where: {
          caseId: id,
          status: { in: ["REQUESTED", "SCHEDULED", "IN_PROGRESS"] },
        },
      });
      assertCustomsReleaseReady({
        declarationNumber,
        valuationAmountMinor,
        releasePermitReference,
        pendingInspections,
      });
    }

    if (input.status === "WITHDRAWN") {
      assertCustomsWithdrawalReady({
        releasedAt: record.releasedAt,
        withdrawnAt: record.withdrawnAt,
      });
    }

    const now = new Date();
    await db.$transaction(async (tx) => {
      await tx.customsClearanceCase.update({
        where: { id },
        data: {
          status: input.status,
          brokerId: input.brokerId,
          customsOffice: input.customsOffice,
          declarationNumber: input.declarationNumber,
          acidNumber: input.acidNumber,
          ucReference: input.ucReference,
          hsCode: input.hsCode,
          valuationAmountMinor:
            input.valuationAmount !== undefined
              ? moneyToMinor(input.valuationAmount)
              : undefined,
          valuationCurrency: input.valuationCurrency,
          valuationSource: input.valuationSource,
          preferentialTreatment: input.preferentialTreatment,
          releasePermitReference: input.releasePermitReference,
          releasedAt: input.releasedAt,
          notes: input.notes,
          ...(input.status === "RELEASED"
            ? {
                releasedAt: input.releasedAt ?? now,
                portWithdrawalEligible: true,
                valuationAssessedById:
                  record.valuationAssessedById ?? auth.user.id,
                valuationAssessedAt: record.valuationAssessedAt ?? now,
              }
            : {}),
          ...(input.status === "WITHDRAWN"
            ? { withdrawnAt: input.withdrawnAt ?? now, portWithdrawalEligible: true }
            : {}),
        },
      });

      if (input.status) {
        const stage = STATUS_TO_STAGE[input.status];
        if (stage && CUSTOMS_PROCEDURE_STAGES.includes(stage)) {
          await tx.customsProcedure.updateMany({
            where: { caseId: id, stage, status: { notIn: ["COMPLETED", "WAIVED"] } },
            data: {
              status: "COMPLETED",
              completedAt: now,
              completedById: auth.user.id,
            },
          });
        }

        await appendShipmentEvent(tx, {
          shipmentId: record.shipmentId,
          category: "CUSTOMS",
          status: input.status,
          description: `Customs case ${record.reference}: ${CUSTOMS_STATUS_LABELS[input.status]}`,
          location: input.customsOffice ?? record.customsOffice ?? null,
          referenceType: "CustomsClearanceCase",
          referenceId: id,
          createdById: auth.user.id,
        });
      }

      await refreshShipmentDimensions(tx, record.shipmentId);
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_CUSTOMS_CASE,
      resourceType: "CustomsClearanceCases",
      resourceId: id,
      metadata: {
        from: record.status,
        to: nextStatus,
        fields: Object.keys(input),
      },
      request,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
