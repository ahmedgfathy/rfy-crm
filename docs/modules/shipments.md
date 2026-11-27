# Shipments and tracking

Permissions: `shipments.view`, `shipments.create`, `shipments.update`,
`shipments.delete` (archive), `shipments.manage_status`, `tracking.view`,
`tracking.manage`.

## Behaviour

- Register at `/shipments` with pagination, search, status and transport-mode
  filters.
- Create/edit includes customer, carrier/supplier, mode, type, route, cargo
  metrics, shipper/consignee, assignee, estimated dates and notes.
- References are generated as `SHP-YYYYMMDD-XXXXXX` when not supplied.
- Detail at `/shipments/[id]` shows the full record, a status-change panel limited
  to legal next states, an event form, and the tracking timeline.
- Creating a shipment writes an initial `DRAFT` event.
- Status changes and events are transactional: the shipment row, the
  `ShipmentEvent` row and audit records stay consistent.
- `PICKED_UP` and `DELIVERED` set the corresponding actual timestamps.
- Archive (`DELETE`) sets `deletedAt`; the record and its timeline remain in the
  database for history and are hidden from lists.

## Status rules

`lib/logistics.ts` defines the statuses, labels, tones and transition table;
`lib/shipment-status.ts` throws `409 INVALID_STATUS_TRANSITION` with the allowed
next states. Terminal states are `CANCELLED` and `RETURNED`.

## API

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/api/shipments` | `shipments.view` |
| `POST` | `/api/shipments` | `shipments.create` |
| `GET` | `/api/shipments/:id` | `shipments.view` |
| `PATCH` | `/api/shipments/:id` | `shipments.update` |
| `DELETE` | `/api/shipments/:id` | `shipments.delete` |
| `POST` | `/api/shipments/:id/status` | `shipments.manage_status` |
| `GET` | `/api/shipments/:id/events` | `tracking.view` |
| `POST` | `/api/shipments/:id/events` | `tracking.manage` |

Query parameters: `search`, `status`, `transportMode`, `customerId`, `supplierId`,
`page`, `pageSize`.

Audit actions: `CREATE_SHIPMENT`, `UPDATE_SHIPMENT`, `DELETE_SHIPMENT`,
`SHIPMENT_STATUS_CHANGED`, `CREATE_TRACKING_EVENT`.

## Files

- `app/api/shipments/**`
- `lib/data/shipments.ts`, `lib/logistics.ts`, `lib/shipment-status.ts`,
  `lib/logistics-guards.ts`
- `components/dashboard/shipment-form.tsx`, `shipments-manager.tsx`,
  `shipment-detail.tsx`
