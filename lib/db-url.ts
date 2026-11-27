import path from "node:path";

/**
 * Resolve `file:./...` SQLite URLs against the project root so the Prisma CLI,
 * the Next.js server and seed scripts always open the exact same database file.
 */
export function resolveDatabaseUrl(value?: string | null): string {
  const url = value?.trim() || `file:./prisma/dev.db`;

  if (!url.startsWith("file:")) {
    return url;
  }

  const filePath = url.slice("file:".length);
  if (path.isAbsolute(filePath)) {
    return url;
  }

  // The path is only used at runtime to open a local SQLite file; telling the
  // bundler to ignore it avoids tracing the whole project into the output.
  return `file:${path.resolve(/* turbopackIgnore: true */ process.cwd(), filePath)}`;
}
