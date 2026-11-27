#!/usr/bin/env bash
# Restore a verified SQLite backup. The current database is backed up first.
# Usage: ./scripts/restore-db.sh backups/dev-YYYYMMDD-HHMMSS.db
set -Eeuo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DB_FILE="${DATABASE_FILE:-$PROJECT_DIR/prisma/dev.db}"
SOURCE="${1:-}"

if [[ -z "$SOURCE" || ! -f "$SOURCE" ]]; then
  echo "Usage: $0 <backup-file>" >&2
  exit 1
fi

echo "Verifying backup..."
node - "$SOURCE" <<'NODE'
const Database = require("better-sqlite3");
const file = process.argv[2];
const db = new Database(file, { readonly: true });
const integrity = db.pragma("integrity_check", { simple: true });
db.close();
if (integrity !== "ok") {
  console.error(`Refusing to restore: integrity check failed (${integrity})`);
  process.exit(1);
}
console.log(`Integrity: ${integrity}`);
NODE

echo "Backing up the current database before restore..."
"$PROJECT_DIR/scripts/backup-db.sh" "$PROJECT_DIR/backups" >/dev/null

cp "$SOURCE" "$DB_FILE"
rm -f "$DB_FILE-wal" "$DB_FILE-shm" "$DB_FILE-journal"
echo "Restored $DB_FILE from $SOURCE"
