import "server-only";

import { HttpError } from "./api";
import { db } from "./db";

export async function assertCustomerExists(customerId: string) {
  const customer = await db.customer.findFirst({
    where: { id: customerId, deletedAt: null },
    select: { id: true },
  });

  if (!customer) {
    throw new HttpError(400, "INVALID_CUSTOMER", "The selected customer does not exist.");
  }
}

export async function assertSupplierExists(supplierId: string | null | undefined) {
  if (!supplierId) return;

  const supplier = await db.supplier.findFirst({
    where: { id: supplierId, deletedAt: null },
    select: { id: true },
  });

  if (!supplier) {
    throw new HttpError(400, "INVALID_SUPPLIER", "The selected supplier does not exist.");
  }
}

export async function assertAssigneeExists(userId: string | null | undefined) {
  if (!userId) return;

  const user = await db.user.findFirst({
    where: { id: userId, deletedAt: null, isActive: true },
    select: { id: true },
  });

  if (!user) {
    throw new HttpError(400, "INVALID_ASSIGNEE", "The selected assignee does not exist.");
  }
}
