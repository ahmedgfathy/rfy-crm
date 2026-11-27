# RFY — Authentication, RBAC and Audit

Next.js 16 (App Router) + TypeScript + Prisma 7 + SQLite, with Argon2id passwords,
server-side sessions, multi-role RBAC, CRUD APIs and an append-only audit trail.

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

## Quick start

```bash
cd ~/projects/rfy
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
| `pnpm build` | Production build |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |
| `pnpm db:migrate --name <change>` | Create/apply a development migration |
| `pnpm db:deploy` | Apply migrations in production |
| `pnpm db:studio` | Browse the database |
| `pnpm db:seed` | Install roles/permissions and bootstrap admin |
| `./scripts/api-examples.sh` | cURL walkthrough (see below) |

## Database

`prisma/schema.prisma` defines:

| Table | Purpose |
| --- | --- |
| `User` | Account, Argon2id hash, status |
| `Role` | `ADMIN`, `MANAGER`, `USER` or custom roles |
| `Permission` | Permission keys such as `users.view` |
| `user_roles` | Many-to-many user ↔ role |
| `role_permissions` | Many-to-many role ↔ permission |
| `sessions` | Hashed session tokens, expiry, IP/user-agent |
| `audit_logs` | Append-only activity trail |
| `login_attempts` | Failed-login window for rate limiting |

Prisma 7 uses a driver adapter, so `prisma.config.ts` and `lib/db.ts` both resolve
`DATABASE_URL` with `lib/db-url.ts` to the same absolute SQLite file.

## RBAC

A user may hold several roles; effective permissions are the union of all assigned
roles. Built-in defaults:

| Permission | ADMIN | MANAGER | USER |
| --- | :---: | :---: | :---: |
| `users.view` | ✓ | ✓ | |
| `users.create` | ✓ | | |
| `users.update` | ✓ | ✓ | |
| `users.delete` | ✓ | | |
| `roles.view` / `roles.create` / `roles.update` / `roles.delete` | ✓ | | |
| `audit.view` | ✓ | | |
| `profile.view` | ✓ | ✓ | ✓ |

Additional guards: role assignment requires `roles.update`; managers cannot edit
admins; nobody can deactivate/delete themselves or remove the last active admin;
the built-in roles cannot be deleted and the `ADMIN` role always keeps all permissions.

## Auth and security

- Argon2id with per-password salts; passwords are never logged or stored in plaintext.
- Login: rate-limited (5 failures / 15 minutes per email+IP), generic error messages,
  constant-ish verification for unknown accounts.
- Session cookie: `HttpOnly`, `SameSite=Lax`, `Secure` in production, 7-day expiry.
- Password changes, deactivation and password resets revoke existing sessions.
- All request bodies and query strings are validated with Zod (`lib/validation.ts`).
- Prisma parameterizes queries; no raw SQL interpolation from user input.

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

Errors use `{ "error": { "code": "...", "message": "..." } }` with HTTP 400/401/403/
404/409/429/500 as appropriate.

### cURL walkthrough

With the dev server running:

```bash
BASE=http://localhost:3000 \
EMAIL=admin@rfy.local \
PASSWORD='your-admin-password' \
./scripts/api-examples.sh
```

The script keeps the session cookie in a jar and exercises login, `/me`, user CRUD,
roles, permissions, audit and logout. Set `USER_ID` to also run user update/delete.

## Audit

`lib/audit.ts` records login success/failure, logout, permission denials, user
creation/update/deletion, role assignment and role changes. Each entry includes
actor, action, resource type/id, timestamp, IP, user-agent and JSON metadata.
The UI at `/audit-logs` is read-only; there is no update/delete API, and database
triggers in the initial migration enforce immutability.

## Verification

```bash
pnpm db:generate
pnpm exec prisma migrate status
pnpm typecheck
pnpm lint
pnpm build
```
