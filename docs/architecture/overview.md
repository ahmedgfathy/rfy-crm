# Architecture overview

RFY is a logistics management system built on Next.js 16 (App Router), React 19,
TypeScript, Prisma 7 with the better-sqlite3 adapter, Tailwind CSS 4 and Zod 4.

## Layers

```
Browser (React client components)
   │  fetch / form submissions
   ▼
Route Handlers (app/api/**/route.ts)      ← authentication + permission check
   │
   ▼
Data access (lib/data/*, server-only)     ← queries, DTO mapping, pagination
   │
   ▼
Prisma Client + better-sqlite3            ← SQLite (WAL off, FK on, 5s busy timeout)
   │
   ▼
Audit trail (append-only, DB triggers)
```

- **Presentation**: server components render pages and pass plain DTOs to client
  components. Client components own local UI state only; business rules live in
  `lib/` and route handlers.
- **Authorization**: `requirePageAuth(permission)` for pages and
  `requireApiAuth(request, permission)` for APIs. Both recompute effective
  permissions from the database on every request.
- **Validation**: every request body and query string is parsed with Zod in
  `lib/validation.ts`; unknown fields are stripped.
- **Audit**: mutations call `recordAudit` with actor, action, resource and
  metadata. The `audit_logs` table rejects `UPDATE`/`DELETE` via SQLite triggers.

## Module map

| Module | Pages | API | Core models |
| --- | --- | --- | --- |
| Identity | `/users`, `/roles`, `/profile` | `/api/users`, `/api/roles`, `/api/auth/*` | `User`, `Role`, `Permission`, `Session` |
| Customers | `/customers`, `/customers/[id]` | `/api/customers` | `Customer`, `CustomerContact`, `CustomerAddress` |
| Suppliers | `/suppliers`, `/suppliers/[id]` | `/api/suppliers` | `Supplier` |
| Shipments | `/shipments`, `/shipments/[id]` | `/api/shipments` | `Shipment` |
| Tracking | shipment detail timeline | `/api/shipments/[id]/events`, `/status` | `ShipmentEvent` |
| Audit | `/audit-logs` | `/api/audit` | `AuditLog` |

Planned but not yet implemented: documents, finance (invoices/payments/expenses),
reporting, notifications and external carrier integrations.

## Shipment lifecycle

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> BOOKED
  DRAFT --> CANCELLED
  BOOKED --> PICKED_UP
  BOOKED --> ON_HOLD
  BOOKED --> CANCELLED
  PICKED_UP --> IN_TRANSIT
  PICKED_UP --> ON_HOLD
  PICKED_UP --> DELAYED
  IN_TRANSIT --> CUSTOMS_CLEARANCE
  IN_TRANSIT --> OUT_FOR_DELIVERY
  IN_TRANSIT --> ON_HOLD
  IN_TRANSIT --> DELAYED
  CUSTOMS_CLEARANCE --> OUT_FOR_DELIVERY
  CUSTOMS_CLEARANCE --> IN_TRANSIT
  OUT_FOR_DELIVERY --> DELIVERED
  ON_HOLD --> BOOKED
  ON_HOLD --> IN_TRANSIT
  DELAYED --> IN_TRANSIT
  DELAYED --> DELIVERED
  DELIVERED --> RETURNED
  CANCELLED --> [*]
  RETURNED --> [*]
```

The transition table lives in `lib/logistics.ts` and is enforced server-side in
`lib/shipment-status.ts`. Both status changes and manual tracking events append a
`ShipmentEvent` row and an audit record.

## Data integrity rules

- Business records (users, customers, suppliers, shipments) use soft deletion
  (`deletedAt` / `isActive`) so history and audit references stay valid.
- Audit rows are never updated or deleted. Hard deletion of a user would require
  `SET NULL` on `audit_logs.user_id`, which the immutability trigger blocks, so the
  API deactivates the user and revokes sessions instead.
- Shipment events cascade with the shipment row; shipments themselves are archived,
  not removed, through the API.
