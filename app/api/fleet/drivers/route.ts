import { handleApiError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { driverSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(request, "fleet.manage");
    const input = await parseJson(request, driverSchema);
    await assertSupplierExists(input.supplierId);

    const driver = await db.driver.create({
      data: {
        name: input.name,
        phone: input.phone ?? null,
        licenseNumber: input.licenseNumber.trim().toUpperCase(),
        licenseExpiry: input.licenseExpiry ?? null,
        supplierId: input.supplierId ?? null,
        status: input.status,
        notes: input.notes ?? null,
      },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_DRIVER,
      resourceType: "Drivers",
      resourceId: driver.id,
      metadata: { name: driver.name, licenseNumber: driver.licenseNumber },
      request,
    });

    return Response.json({ driver }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
