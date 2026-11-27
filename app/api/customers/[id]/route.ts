import { handleApiError, HttpError, parseJson } from "@/lib/api";
import { AuditAction, recordAudit } from "@/lib/audit";
import { requireApiAuth } from "@/lib/auth";
import { getCustomer } from "@/lib/data/customers";
import { db } from "@/lib/db";
import { customerUpdateSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/customers/[id]">;

async function loadCustomer(id: string) {
  const customer = await db.customer.findFirst({ where: { id, deletedAt: null } });
  if (!customer) {
    throw new HttpError(404, "NOT_FOUND", "Customer not found.");
  }
  return customer;
}

export async function GET(request: Request, ctx: Ctx) {
  try {
    await requireApiAuth(request, "customers.view");
    const { id } = await ctx.params;
    const customer = await getCustomer(id);
    if (!customer) {
      throw new HttpError(404, "NOT_FOUND", "Customer not found.");
    }
    return Response.json({ customer });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "customers.update");
    const { id } = await ctx.params;
    const input = await parseJson(request, customerUpdateSchema);
    await loadCustomer(id);

    await db.$transaction(async (tx) => {
      await tx.customer.update({
        where: { id },
        data: {
          type: input.type,
          name: input.name,
          companyName: input.companyName,
          email: input.email,
          phone: input.phone,
          taxNumber: input.taxNumber,
          commercialRegistration: input.commercialRegistration,
          status: input.status,
          notes: input.notes,
        },
      });

      if (input.contacts !== undefined) {
        await tx.customerContact.deleteMany({ where: { customerId: id } });
        if (input.contacts.length) {
          await tx.customerContact.createMany({
            data: input.contacts.map((contact, index) => ({
              customerId: id,
              name: contact.name,
              title: contact.title ?? null,
              email: contact.email ?? null,
              phone: contact.phone ?? null,
              isPrimary: contact.isPrimary && index === 0,
            })),
          });
        }
      }

      if (input.addresses !== undefined) {
        await tx.customerAddress.deleteMany({ where: { customerId: id } });
        if (input.addresses.length) {
          await tx.customerAddress.createMany({
            data: input.addresses.map((address, index) => ({
              customerId: id,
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
          });
        }
      }
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.UPDATE_CUSTOMER,
      resourceType: "Customers",
      resourceId: id,
      metadata: {
        fields: Object.keys(input).filter((key) => input[key as keyof typeof input] !== undefined),
      },
      request,
    });

    const customer = await getCustomer(id);
    return Response.json({ customer });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const auth = await requireApiAuth(request, "customers.delete");
    const { id } = await ctx.params;
    const customer = await loadCustomer(id);

    await db.customer.update({
      where: { id },
      data: { deletedAt: new Date(), status: "INACTIVE" },
    });

    await recordAudit({
      userId: auth.user.id,
      action: AuditAction.DELETE_CUSTOMER,
      resourceType: "Customers",
      resourceId: id,
      metadata: { code: customer.code, name: customer.name, softDelete: true },
      request,
    });

    return Response.json({ ok: true, deactivated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
