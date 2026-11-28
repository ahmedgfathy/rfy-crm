import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { driverSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/fleet/drivers/[id]">;

async function loadDriver(id: string) {
  const driver = await db.driver.findFirst({ where: { id, deletedAt: null } });
  if (!driver) {
    throw new HttpError(404, "NOT_FOUND", "Driver not found.");
  }
  return driver;
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "fleet.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, driverSchema);
    await loadDriver(id);
    await assertSupplierExists(input.supplierId);

    const driver = await db.driver.update({
      where: { id },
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
      action: "UPDATE_DRIVER",
      resourceType: "Drivers",
      resourceId: driver.id,
      metadata: { name: driver.name, status: driver.status },
      request,
    });

    return Response.json({ driver });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "fleet.manage");
    const { id } = await ctx.params;
    await loadDriver(id);

    const driver = await db.driver.update({
      where: { id },
      data: { deletedAt: new Date(), status: "INACTIVE" },
    });

    await recordAudit({
      userId: auth.user.id,
      action: "ARCHIVE_DRIVER",
      resourceType: "Drivers",
      resourceId: driver.id,
      metadata: { name: driver.name },
      request,
    });

    return Response.json({ archived: true });
  } catch (error) {
    return handleApiError(error);
  }
}
