import "server-only";

import { db } from "@/lib/db";
import { toSupplierDto, type SupplierDto } from "@/lib/dto";
import type { SupplierStatus, SupplierType } from "@/lib/logistics";

export async function listSuppliers(input: {
  page?: number;
  pageSize?: number;
  search?: string;
  type?: SupplierType;
  status?: SupplierStatus;
}): Promise<{
  data: SupplierDto[];
  pagination: { page: number; pageSize: number; total: number };
}> {
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 20;
  const search = input.search?.trim();

  const where = {
    deletedAt: null,
    ...(input.type ? { type: input.type } : {}),
    ...(input.status ? { status: input.status } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { code: { contains: search } },
            { email: { contains: search } },
            { phone: { contains: search } },
            { contactName: { contains: search } },
          ],
        }
      : {}),
  };

  const [total, suppliers] = await Promise.all([
    db.supplier.count({ where }),
    db.supplier.findMany({
      where,
      include: { _count: { select: { shipments: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    data: suppliers.map(toSupplierDto),
    pagination: { page, pageSize, total },
  };
}

export async function getSupplier(id: string) {
  const supplier = await db.supplier.findFirst({
    where: { id, deletedAt: null },
    include: { _count: { select: { shipments: true } } },
  });

  return supplier ? toSupplierDto(supplier) : null;
}

export async function listSupplierOptions() {
  return db.supplier.findMany({
    where: { deletedAt: null, status: "ACTIVE" },
    select: { id: true, code: true, name: true, type: true },
    orderBy: { name: "asc" },
  });
}
