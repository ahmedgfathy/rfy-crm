#!/usr/bin/env bash
# Create a verified, timestamped SQLite backup.
# Usage: ./scripts/backup-db.sh [destination-directory]
set -Eeuo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DB_FILE="${DATABASE_FILE:-$PROJECT_DIR/prisma/dev.db}"
DEST_DIR="${1:-$PROJECT_DIR/backups}"

if [[ ! -f "$DB_FILE" ]]; then
  echo "ERROR: database not found at $DB_FILE" >&2
  exit 1
fi

mkdir -p "$DEST_DIR"
STAMP="$(date +%Y%m%d-%H%M%S)"
TARGET="$DEST_DIR/$(basename "$DB_FILE" .db)-$STAMP.db"

# Use SQLite's online backup API via better-sqlite3 so the copy is consistent.
node - "$DB_FILE" "$TARGET" <<'NODE'
const Database = require("better-sqlite3");
const [source, target] = process.argv.slice(2);
const db = new Database(source, { readonly: true });
db.backup(target)
  .then(() => {
    const check = new Database(target, { readonly: true });
    const integrity = check.pragma("integrity_check", { simple: true });
    const tables = check.prepare("select count(*) as c from sqlite_master where type='table'").get().c;
    check.close();
    db.close();
    if (integrity !== "ok") {
      console.error(`Backup integrity check failed: ${integrity}`);
      process.exit(1);
    }
    console.log(`Backup created: ${target}`);
    console.log(`Integrity: ${integrity}; tables: ${tables}`);
  })
  .catch((error) => {
    console.error("Backup failed:", error.message);
    process.exit(1);
  });
NODE
