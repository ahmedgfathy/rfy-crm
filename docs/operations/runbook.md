# Operations runbook

## Before any risky change

```bash
./scripts/backup-db.sh
```

The script uses SQLite's online backup API, runs `integrity_check`, and prints the
backup path and table count. Backups live in `backups/` (git-ignored).

## Restore

```bash
./scripts/restore-db.sh backups/dev-YYYYMMDD-HHMMSS.db
```

The script verifies the backup first, backs up the current database, then replaces
the file and removes stale `-wal`/`-shm`/`-journal` files. Stop the app before
restoring if it is running.

## Migrations

```bash
pnpm prisma migrate status   # check pending
pnpm db:deploy               # apply in production
pnpm db:sync-rbac            # install new permissions on built-in roles
```

`pnpm db:sync-rbac` is idempotent and only resets built-in roles
(`ADMIN`, `MANAGER`, `USER`); custom roles are untouched. `pnpm db:seed` also
requires `ADMIN_EMAIL`/`ADMIN_PASSWORD` and never resets an existing password
unless `ADMIN_RESET_PASSWORD=true`.

## Verification checklist

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Runtime smoke test (on a disposable database) should cover: login, customer
create/list/detail, supplier create, shipment create, legal status change,
rejected illegal transition, tracking event, audit entries, soft delete.

## User deletion

Users are deactivated, not hard-deleted. This preserves audit history because the
audit table is append-only and a hard delete would require rewriting audit rows.
Deactivation sets `isActive=false`, `deletedAt`, revokes all sessions, and writes a
`DELETE_USER` audit record.

## Troubleshooting

- `Cannot read properties of undefined (reading 'count')` after a schema change —
  the long-running `next dev` process still holds the previous generated Prisma
  client in memory. Run `pnpm prisma generate` and **restart** `pnpm dev`.
- `SQLITE_CONSTRAINT_TRIGGER audit logs are immutable` — code tried to update or
  delete an audit row, or hard-delete a referenced user. Use soft deletion.
- `P2002` on create — duplicate unique `code`/`reference`/`email`; retry with a new
  generated value.
- `409 INVALID_STATUS_TRANSITION` — the UI offers only legal next states; use the
  returned `allowed` list.
- Login loop after deploy — check `NODE_ENV=production` and that the site is served
  over HTTPS (or locally) so the `Secure` cookie is stored.
