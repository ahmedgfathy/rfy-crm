import "server-only";

import { db } from "@/lib/db";
import { toUserDto, type UserDto } from "@/lib/dto";

export async function listUsers(input: {
  page?: number;
  pageSize?: number;
  search?: string;
}): Promise<{ data: UserDto[]; pagination: { page: number; pageSize: number; total: number } }> {
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 10;
  const search = input.search?.trim();

  const where = {
    deletedAt: null,
    ...(search
      ? { OR: [{ email: { contains: search } }, { name: { contains: search } }] }
      : {}),
  };

  const [total, users] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      include: { roles: { include: { role: { select: { id: true, name: true } } } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    data: users.map(toUserDto),
    pagination: { page, pageSize, total },
  };
}
