# RFY — Logistics Management System

Next.js 16 (App Router) + TypeScript + Prisma 7 + SQLite, with Argon2id passwords,
server-side sessions, multi-role RBAC, an append-only audit trail, and real
customers, suppliers, shipments and tracking.

## Modules

| Module | Status | Where |
| --- | --- | --- |
| Identity (users, roles, sessions, audit) | Implemented | `/users`, `/roles`, `/audit-logs`, `/profile` |
| Customers (contacts, addresses) | Implemented | `/customers` |
| Suppliers & carriers | Implemented | `/suppliers` |
| Shipments (job lifecycle, assignment, cargo) | Implemented | `/shipments` |
| Freight forwarding (bookings, B/L, containers, FCL/LCL) | Implemented | `/freight`, shipment workspace |
| Egyptian customs clearance (stages, inspections, payments, release) | Implemented | `/customs`, shipment workspace |
| Transportation (orders, trips, POD) and fleet | Implemented | `/transport`, `/fleet` |
| Warehousing (warehouses, receipts, handling, issues) | Implemented | `/fleet`, shipment workspace |
| Documents (checklist, validation, references) | Implemented | shipment workspace |
| Costs, revenue, invoices, shipment profitability | Implemented | shipment workspace |
| Reports and notifications | Planned | — |

Domain rules, statuses and API reference: `docs/modules/logistics-workflow.md`.

Detailed docs: `docs/architecture/`, `docs/database/`, `docs/modules/`,
`docs/deployment/`, `docs/operations/`.

## Architecture

```
Next.js UI  →  Route Handlers  →  Data Access Layer (server-only)  →  SQLite/Prisma
                    │                     │
              session + RBAC          audit records
```

- Every page and API checks permissions on the server. Hiding UI is only cosmetic.
- Database access lives in `lib/db.ts` and `lib/data/*` behind `import "server-only"`.
- Session tokens are random 32-byte values; only their SHA-256 hashes are stored.
- Audit records are append-only: SQLite triggers reject `UPDATE`/`DELETE`.
- Business records are soft-deleted so history and audit references survive.

## Quick start

```bash
pnpm install

cp .env.example .env
# Edit DATABASE_URL if needed (default: file:./prisma/dev.db)

pnpm db:generate
pnpm db:deploy          # applies prisma/migrations
pnpm db:seed            # needs ADMIN_EMAIL + ADMIN_PASSWORD in the environment
pnpm dev
```

Create the first administrator without putting the password in a file:

```bash
ADMIN_EMAIL='admin@rfy.local' \
ADMIN_PASSWORD='a-long-unique-password-with-1-number' \
ADMIN_NAME='Administrator' \
pnpm db:seed
```

`pnpm db:seed` is idempotent: it installs permissions and built-in roles, and only
creates the admin if absent. Set `ADMIN_RESET_PASSWORD=true` to rotate an existing
admin password and revoke all of that user's sessions.

Useful commands:

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Production build / server |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |
| `pnpm test` | Pure-domain tests (status lifecycle, validation, RBAC) |
| `pnpm db:migrate --name <change>` | Create/apply a development migration |
| `pnpm db:deploy` | Apply migrations in production |
| `pnpm db:sync-rbac` | Install new permissions on built-in roles |
| `pnpm db:studio` | Browse the database |
| `pnpm db:seed` | Install roles/permissions and bootstrap admin |
| `pnpm db:seed-demo` | Curated cross-module demo dataset |
| `pnpm db:seed-demo-50` | Idempotent 50 records per module (re-runnable) |
| `pnpm db:backup` | Verified SQLite backup into `backups/` |
| `./scripts/api-examples.sh` | cURL walkthrough including logistics flow |

> After changing `prisma/schema.prisma`, run `pnpm prisma generate` **and restart**
> `pnpm dev`. A running dev server keeps the old Prisma client in memory, which
> surfaces as `Cannot read properties of undefined (reading 'count')`.

## Database

`prisma/schema.prisma` defines:

| Table | Purpose |
| --- | --- |
| `User` | Account, Argon2id hash, active flag, soft delete |
| `Role` / `Permission` | Built-in and custom roles, permission catalog |
| `user_roles` / `role_permissions` | Many-to-many assignments |
| `sessions` | Hashed session tokens, expiry, IP/user-agent |
| `audit_logs` | Append-only activity trail |
| `login_attempts` | Failed-login window for rate limiting |
| `customers` / `customer_contacts` / `customer_addresses` | Customer registry |
| `suppliers` | Suppliers, carriers, forwarders, brokers |
| `shipments` | Job record with six independent status dimensions |
| `shipment_events` | Categorised timeline and status history |
| `freight_bookings` / `containers` | Master movements, B/L data, containers |
| `customs_clearance_cases` + declarations, inspections, payments, procedures | Customs workflow |
| `regulatory_requirements` | Configurable per-commodity document requirements |
| `transport_orders` / `transport_stops` / `delivery_proofs` | Local transport lifecycle |
| `vehicles` / `drivers` | Fleet with licence and permit validity |
| `warehouses` / `warehouse_movements` | Storage and handling |
| `shipment_documents` | Document metadata, validation and file references |
| `shipment_costs` / `shipment_revenues` / `shipment_invoices` | Costs, revenue and invoices in minor units |

Prisma 7 uses a driver adapter, so `prisma.config.ts` and `lib/db.ts` both resolve
`DATABASE_URL` with `lib/db-url.ts` to the same absolute SQLite file.

## RBAC

A user may hold several roles; effective permissions are the union of all assigned
roles. There are 35 permission keys covering identity, customers, suppliers,
shipments, tracking, documents, finance, reporting and notifications. Built-in
defaults:

- **ADMIN** — every permission.
- **MANAGER** — operational read/write for customers, suppliers, shipments,
  tracking, documents; read-only finance and reports.
- **USER** — own profile plus read-only shipments, tracking and notifications.

Additional guards: role assignment requires `roles.update`; managers cannot edit
admins; nobody can deactivate themselves or remove the last active admin; built-in
roles cannot be deleted and `ADMIN` always keeps all permissions.

## Shipment lifecycle

The job milestone is `DRAFT → BOOKED → PICKED_UP → IN_TRANSIT → CUSTOMS_CLEARANCE →
OUT_FOR_DELIVERY → DELIVERED`, with `ON_HOLD`, `DELAYED`, `CANCELLED` and `RETURNED`
branches. Transitions are validated server-side in `lib/shipment-status.ts`; illegal
moves return `409` with the allowed next states.

The job is not the whole story: freight, customs, transport, warehouse, documents
and finance each have an independent status dimension derived from their own
records (`lib/workflow-sync.ts`). A vessel can arrive while customs is still under
inspection, and customs can be released before a truck is assigned.

## API

| Endpoint | Required permission |
| --- | --- |
| `POST /api/auth/login` | — |
| `POST /api/auth/logout` | — |
| `GET /api/auth/me` | authenticated |
| `GET/POST /api/users` | `users.view` / `users.create` |
| `GET/PATCH/DELETE /api/users/:id` | `users.view` / `users.update` / `users.delete` |
| `GET/POST /api/roles` | `roles.view` / `roles.create` |
| `GET/PATCH/DELETE /api/roles/:id` | `roles.view` / `roles.update` / `roles.delete` |
| `GET /api/permissions` | `roles.view` |
| `GET /api/audit` | `audit.view` |
| `GET/POST /api/customers` | `customers.view` / `customers.create` |
| `GET/PATCH/DELETE /api/customers/:id` | `customers.view` / `customers.update` / `customers.delete` |
| `GET/POST /api/suppliers` | `suppliers.view` / `suppliers.create` |
| `GET/PATCH/DELETE /api/suppliers/:id` | `suppliers.view` / `suppliers.update` / `suppliers.delete` |
| `GET/POST /api/shipments` | `shipments.view` / `shipments.create` |
| `GET/PATCH/DELETE /api/shipments/:id` | `shipments.view` / `shipments.update` / `shipments.delete` |
| `POST /api/shipments/:id/status` | `shipments.manage_status` |
| `GET/POST /api/shipments/:id/events` | `tracking.view` / `tracking.manage` |

Errors use `{ "error": { "code": "...", "message": "..." } }` with HTTP 400/401/403/
404/409/429/500 as appropriate.

## Security

- Argon2id with per-password salts; passwords are never logged or stored in plaintext.
- Login: rate-limited (5 failures / 15 minutes per email+IP), generic errors,
  constant-ish verification for unknown accounts.
- Session cookie: `HttpOnly`, `SameSite=Lax`, `Secure` in production, 7-day expiry.
- Password changes, deactivation and password resets revoke existing sessions.
- All request bodies and query strings are validated with Zod (`lib/validation.ts`).
- Prisma parameterizes queries; no raw SQL interpolation from user input.
- Uploaded documents (planned) must be validated and served through authorized
  routes, never from a public directory.

## Audit

`lib/audit.ts` records login success/failure, logout, permission denials, identity
changes, and all logistics mutations. Each entry includes actor, action, resource
type/id, timestamp, IP, user-agent and JSON metadata. The UI at `/audit-logs` is
read-only; there is no update/delete API, and database triggers enforce immutability.

## Backups

```bash
pnpm db:backup                          # verified timestamped backup
./scripts/restore-db.sh backups/<file>  # verify, back up current, restore
```

Backups contain password hashes and PII and are git-ignored.

## Deployment

See `docs/deployment/production.md`. `setup-nginx.sh` builds the app, applies
migrations, installs a systemd service running `pnpm start`, and configures Nginx.
It no longer uses `pnpm dev`.

## Verification

```bash
pnpm db:generate
pnpm exec prisma migrate status
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```
