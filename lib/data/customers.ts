import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { toCustomerDto, type CustomerDto } from "@/lib/dto";
import type { CustomerStatus } from "@/lib/logistics";

const customerInclude = {
  contacts: { orderBy: [{ isPrimary: "desc" }, { name: "asc" }] },
  addresses: { orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }] },
  _count: { select: { shipments: true } },
} satisfies Prisma.CustomerInclude;

export async function listCustomers(input: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: CustomerStatus;
}): Promise<{
  data: CustomerDto[];
  pagination: { page: number; pageSize: number; total: number };
}> {
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 20;
  const search = input.search?.trim();

  const where = {
    deletedAt: null,
    ...(input.status ? { status: input.status } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { code: { contains: search } },
            { email: { contains: search } },
            { phone: { contains: search } },
            { companyName: { contains: search } },
          ],
        }
      : {}),
  };

  const [total, customers] = await Promise.all([
    db.customer.count({ where }),
    db.customer.findMany({
      where,
      include: customerInclude,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    data: customers.map(toCustomerDto),
    pagination: { page, pageSize, total },
  };
}

export async function getCustomer(id: string) {
  const customer = await db.customer.findFirst({
    where: { id, deletedAt: null },
    include: customerInclude,
  });

  return customer ? toCustomerDto(customer) : null;
}

export async function listCustomerOptions() {
  return db.customer.findMany({
    where: { deletedAt: null, status: { not: "BLOCKED" } },
    select: { id: true, code: true, name: true },
    orderBy: { name: "asc" },
  });
}
