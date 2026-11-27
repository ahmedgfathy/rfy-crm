# Database

Engine: SQLite through Prisma 7 + `@prisma/adapter-better-sqlite3`. The schema is
`prisma/schema.prisma`; migrations live in `prisma/migrations/`.

## Migrations

| Migration | Contents |
| --- | --- |
| `20261127214523_init` | IAM tables, indexes and the audit immutability triggers |
| `20261127232213_logistics_core` | `User.deletedAt`, customers/contacts/addresses, suppliers, shipments, shipment events |

Commands:

```bash
pnpm db:migrate --name <change>   # development: create + apply
pnpm db:deploy                   # production: apply pending migrations only
pnpm exec prisma migrate status  # inspect state
```

Never edit an applied migration. Add a new one.

## Models

### Identity

- `User` — email, Argon2id `passwordHash`, `isActive`, `deletedAt`.
- `Role` / `Permission` — many-to-many through `user_roles` and `role_permissions`.
- `Session` — SHA-256 token hash, expiry, revocation, IP and user agent.
- `AuditLog` — append-only; `user` relation uses `SET NULL` but deletion is blocked
  by triggers, so user deletion is a soft delete in the application.
- `LoginAttempt` — login rate-limiting window.

### Customers

- `Customer` — unique `code`, type, status, tax/commercial identifiers, soft delete.
- `CustomerContact` — contacts per customer, one primary flag.
- `CustomerAddress` — billing/shipping addresses per customer.

### Suppliers and carriers

- `Supplier` — unique `code`, `type` (`SUPPLIER`, `CARRIER`, `FREIGHT_FORWARDER`,
  `CUSTOMS_BROKER`, `TRANSPORT_COMPANY`), status, soft delete.

### Shipments and tracking

- `Shipment` — unique `reference`, customer (required), supplier (optional), status,
  transport mode/type, route, cargo metrics, shipper/consignee, assignee, dates,
  soft delete.
- `ShipmentEvent` — timeline entries with optional status, location, visibility,
  source and actor. Indexed by `(shipment_id, event_at)`.

All foreign keys are enforced (`PRAGMA foreign_keys = 1`). Shipment → customer is
`RESTRICT`; shipment → supplier/assignee is `SET NULL`; events cascade with their
shipment.

## Indexes

Search and list queries use indexes on `name`, `code` (unique), `status`,
`deletedAt`, `createdAt`, `customerId`, `supplierId`, `transportMode`, and
`(shipmentId, eventAt)`. List endpoints paginate (default 20, max 100) and use
`count` + `findMany` in parallel.

## Money and precision

No financial tables exist yet. When finance is added, amounts must be stored as
integer minor units or `Decimal` (not floating point), with an explicit currency
column and per-currency totals. Do not describe the result as double-entry
accounting unless a real double-entry ledger is implemented.

## Backups

`scripts/backup-db.sh` uses SQLite's online backup API and verifies
`integrity_check` plus a table count. Backups are timestamped under `backups/` and
are git-ignored because they contain password hashes and PII.

```bash
./scripts/backup-db.sh                 # writes backups/dev-YYYYMMDD-HHMMSS.db
./scripts/restore-db.sh backups/<file> # verifies, backs up current DB, restores
```
