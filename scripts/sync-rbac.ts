import "dotenv/config";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";
import { resolveDatabaseUrl } from "../lib/db-url";
import { syncPermissionsAndBuiltinRoles } from "../lib/rbac-sync";

const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: resolveDatabaseUrl(process.env.DATABASE_URL),
  }),
});

async function main() {
  const result = await syncPermissionsAndBuiltinRoles(db);
  console.log(
    `RBAC synced: ${result.permissionCount} permissions, built-in roles: ${result.roles.join(", ")}.`,
  );
}

main()
  .catch((error) => {
    console.error("RBAC sync failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
