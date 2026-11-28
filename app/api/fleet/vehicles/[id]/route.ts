import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { assertSupplierExists } from "@/lib/logistics-guards";
import { vehicleSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/fleet/vehicles/[id]">;

async function loadVehicle(id: string) {
  const vehicle = await db.vehicle.findFirst({ where: { id, deletedAt: null } });
  if (!vehicle) {
    throw new HttpError(404, "NOT_FOUND", "Vehicle not found.");
  }
  return vehicle;
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "fleet.manage");
    const { id } = await ctx.params;
    const input = await parseJson(request, vehicleSchema);
    await loadVehicle(id);
    await assertSupplierExists(input.supplierId);

    const vehicle = await db.vehicle.update({
      where: { id },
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
      action: "UPDATE_VEHICLE",
      resourceType: "Vehicles",
      resourceId: vehicle.id,
      metadata: { plateNumber: vehicle.plateNumber, status: vehicle.status },
      request,
    });

    return Response.json({ vehicle });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "fleet.manage");
    const { id } = await ctx.params;
    await loadVehicle(id);

    const vehicle = await db.vehicle.update({
      where: { id },
      data: { deletedAt: new Date(), status: "INACTIVE" },
    });

    await recordAudit({
      userId: auth.user.id,
      action: "ARCHIVE_VEHICLE",
      resourceType: "Vehicles",
      resourceId: vehicle.id,
      metadata: { plateNumber: vehicle.plateNumber },
      request,
    });

    return Response.json({ archived: true });
  } catch (error) {
    return handleApiError(error);
  }
}
