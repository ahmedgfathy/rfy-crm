import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { listSuppliers } from "@/lib/data/suppliers";
import { db } from "@/lib/db";
import { toSupplierDto } from "@/lib/dto";
import { generateSupplierCode } from "@/lib/logistics";
import { supplierCreateSchema, supplierListQuerySchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    await requireApiAuth(request, "suppliers.view");

    const params = supplierListQuerySchema.safeParse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    if (!params.success) {
      throw new HttpError(400, "VALIDATION_ERROR", "Invalid query parameters.");
    }

    return Response.json(await listSuppliers(params.data));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(request, "suppliers.create");
    const input = await parseJson(request, supplierCreateSchema);
    const code = input.code?.trim() || generateSupplierCode();

    const supplier = await db.supplier.create({
      data: {
        code,
        type: input.type,
        name: input.name,
        contactName: input.contactName ?? null,
        email: input.email ?? null,
        phone: input.phone ?? null,
        address: input.address ?? null,
        taxNumber: input.taxNumber ?? null,
        status: input.status,
        notes: input.notes ?? null,
      },
      include: { _count: { select: { shipments: true } } },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_SUPPLIER,
      resourceType: "Suppliers",
      resourceId: supplier.id,
      metadata: { code: supplier.code, name: supplier.name, type: supplier.type },
      request,
    });

    return Response.json({ supplier: toSupplierDto(supplier) }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
