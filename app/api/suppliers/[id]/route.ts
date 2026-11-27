import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { getSupplier } from "@/lib/data/suppliers";
import { db } from "@/lib/db";
import { toSupplierDto } from "@/lib/dto";
import { supplierUpdateSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/suppliers/[id]">;

async function loadSupplier(id: string) {
  const supplier = await db.supplier.findFirst({ where: { id, deletedAt: null } });
  if (!supplier) {
    throw new HttpError(404, "NOT_FOUND", "Supplier not found.");
  }
  return supplier;
}

export async function GET(request: Request, ctx: Ctx) {
  try {
    await requireApiAuth(request, "suppliers.view");
    const { id } = await ctx.params;
    const supplier = await getSupplier(id);
    if (!supplier) {
      throw new HttpError(404, "NOT_FOUND", "Supplier not found.");
    }
    return Response.json({ supplier });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "suppliers.update");
    const { id } = await ctx.params;
    const input = await parseJson(request, supplierUpdateSchema);
    await loadSupplier(id);

    const supplier = await db.supplier.update({
      where: { id },
      data: {
        type: input.type,
        name: input.name,
        contactName: input.contactName,
        email: input.email,
        phone: input.phone,
        address: input.address,
        taxNumber: input.taxNumber,
        status: input.status,
        notes: input.notes,
      },
      include: { _count: { select: { shipments: true } } },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_SUPPLIER,
      resourceType: "Suppliers",
      resourceId: id,
      metadata: {
        fields: Object.keys(input).filter((key) => input[key as keyof typeof input] !== undefined),
      },
      request,
    });

    return Response.json({ supplier: toSupplierDto(supplier) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "suppliers.delete");
    const { id } = await ctx.params;
    const supplier = await loadSupplier(id);

    await db.supplier.update({
      where: { id },
      data: { deletedAt: new Date(), status: "INACTIVE" },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.DELETE_SUPPLIER,
      resourceType: "Suppliers",
      resourceId: id,
      metadata: { code: supplier.code, name: supplier.name, softDelete: true },
      request,
    });

    return Response.json({ ok: true, deactivated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
