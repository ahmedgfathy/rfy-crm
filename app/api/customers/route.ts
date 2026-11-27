import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { listCustomers } from "@/lib/data/customers";
import { db } from "@/lib/db";
import { toCustomerDto } from "@/lib/dto";
import { generateCustomerCode } from "@/lib/logistics";
import { customerCreateSchema, customerListQuerySchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    await requireApiAuth(request, "customers.view");

    const params = customerListQuerySchema.safeParse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    if (!params.success) {
      throw new HttpError(400, "VALIDATION_ERROR", "Invalid query parameters.");
    }

    return Response.json(await listCustomers(params.data));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(request, "customers.create");
    const input = await parseJson(request, customerCreateSchema);
    const code = input.code?.trim() || generateCustomerCode();

    const customer = await db.customer.create({
      data: {
        code,
        type: input.type,
        name: input.name,
        companyName: input.companyName ?? null,
        email: input.email ?? null,
        phone: input.phone ?? null,
        taxNumber: input.taxNumber ?? null,
        commercialRegistration: input.commercialRegistration ?? null,
        status: input.status,
        notes: input.notes ?? null,
        createdById: auth.user.id,
        contacts: input.contacts.length
          ? {
              create: input.contacts.map((contact, index) => ({
                name: contact.name,
                title: contact.title ?? null,
                email: contact.email ?? null,
                phone: contact.phone ?? null,
                isPrimary: contact.isPrimary && index === 0,
              })),
            }
          : undefined,
        addresses: input.addresses.length
          ? {
              create: input.addresses.map((address, index) => ({
                type: address.type,
                label: address.label ?? null,
                line1: address.line1,
                line2: address.line2 ?? null,
                city: address.city ?? null,
                state: address.state ?? null,
                postalCode: address.postalCode ?? null,
                country: address.country ?? null,
                isPrimary: address.isPrimary && index === 0,
              })),
            }
          : undefined,
      },
      include: {
        contacts: true,
        addresses: true,
        _count: { select: { shipments: true } },
      },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.CREATE_CUSTOMER,
      resourceType: "Customers",
      resourceId: customer.id,
      metadata: { code: customer.code, name: customer.name },
      request,
    });

    return Response.json({ customer: toCustomerDto(customer) }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
