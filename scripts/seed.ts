import "dotenv/config";

import argon2 from "argon2";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient, type Prisma } from "../generated/prisma/client";
import { resolveDatabaseUrl } from "../lib/db-url";
import { syncPermissionsAndBuiltinRoles } from "../lib/rbac-sync";
import { passwordSchema } from "../lib/validation";

const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: resolveDatabaseUrl(process.env.DATABASE_URL),
  }),
});

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordResult = passwordSchema.safeParse(process.env.ADMIN_PASSWORD);

  if (!email || !email.includes("@")) {
    throw new Error("Set ADMIN_EMAIL to a valid email address before seeding.");
  }

  if (!passwordResult.success) {
    throw new Error(
      "ADMIN_PASSWORD must be at least 12 characters and contain a letter and a number.",
    );
  }

  await syncPermissionsAndBuiltinRoles(db);

  const adminRole = await db.role.findUniqueOrThrow({ where: { name: "ADMIN" } });
  const existingUser = await db.user.findUnique({ where: { email } });

  if (!existingUser) {
    const passwordHash = await argon2.hash(passwordResult.data, {
      type: argon2.argon2id,
    });
    const admin = await db.user.create({
      data: {
        email,
        name: process.env.ADMIN_NAME?.trim() || "Administrator",
        passwordHash,
      },
    });

    await db.userRole.create({
      data: { userId: admin.id, roleId: adminRole.id },
    });
    await db.auditLog.create({
      data: {
        userId: admin.id,
        action: "CREATE_USER",
        resourceType: "Users",
        resourceId: admin.id,
        metadata: { source: "seed", email } as Prisma.InputJsonValue,
      },
    });

    console.log(`Created administrator ${email} with the ADMIN role.`);
  } else {
    if (process.env.ADMIN_RESET_PASSWORD === "true") {
      const passwordHash = await argon2.hash(passwordResult.data, {
        type: argon2.argon2id,
      });
      await db.user.update({
        where: { id: existingUser.id },
        data: { passwordHash, isActive: true },
      });
      await db.session.updateMany({
        where: { userId: existingUser.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await db.auditLog.create({
        data: {
          userId: existingUser.id,
          action: "UPDATE_USER",
          resourceType: "Users",
          resourceId: existingUser.id,
          metadata: { source: "seed", passwordReset: true } as Prisma.InputJsonValue,
        },
      });
      console.log(`Reset password for ${email} and revoked its sessions.`);
    } else {
      console.log(`Administrator ${email} already exists; password unchanged.`);
    }

    await db.userRole.upsert({
      where: {
        userId_roleId: { userId: existingUser.id, roleId: adminRole.id },
      },
      update: {},
      create: { userId: existingUser.id, roleId: adminRole.id },
    });
  }

  console.log("Seed complete: permissions and built-in roles are up to date.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
