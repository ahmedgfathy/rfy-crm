import { handleApiError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { vehicleSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(request, "fleet.manage");
    const input = await parseJson(request, vehicleSchema);
    await assertSupplierExists(input.supplierId);

    const vehicle = await db.vehicle.create({
      data: {
        plateNumber: input.plateNumber.trim().toUpperCase(),
        type: input.type,
        ownership: input.ownership,
        supplierId: input.supplierId ?? null,
        capacityKg: input.capacityKg ?? null,
        registrationExpiry: input.registrationExpiry ?? null,
        permitExpiry: input.permitExpiry ?? null,
        status: input.status,
        notes: input.notes ?? null,
      },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_VEHICLE,
      resourceType: "Vehicles",
      resourceId: vehicle.id,
      metadata: { plateNumber: vehicle.plateNumber, type: vehicle.type },
      request,
    });

    return Response.json({ vehicle }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
