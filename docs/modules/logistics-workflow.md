# Freight, customs, transport and finance workflow

This module turns a shipment from a single status field into an operations file with
independent, coordinated dimensions.

## Domain split

| Domain | Entity | Lifecycle |
| --- | --- | --- |
| Job | `Shipment` | `lib/logistics.ts` shipment statuses |
| International freight | `FreightBooking`, `Container` | DRAFT → REQUESTED → CONFIRMED → IN_TRANSIT → ARRIVED → CLOSED |
| Customs clearance | `CustomsClearanceCase`, `CustomsDeclaration`, `CustomsInspection`, `CustomsPayment`, `CustomsProcedure` | PRE_CLEARANCE → CLASSIFICATION → DECLARATION → REGULATORY_APPROVALS → INSPECTION → VALUATION → PAYMENT → RELEASED → WITHDRAWN |
| Transportation | `TransportOrder`, `TransportStop`, `DeliveryProof`, `Vehicle`, `Driver` | PENDING_ASSIGNMENT → ASSIGNED → DISPATCHED → PICKED_UP → IN_TRANSIT → ARRIVED → DELIVERED → COMPLETED (plus DELAYED, ON_HOLD, FAILED_DELIVERY, CARGO_DAMAGED, CANCELLED) |
| Warehousing | `Warehouse`, `WarehouseMovement` | receipts, handling and issues drive the warehouse dimension |
| Documents | `ShipmentDocument` | validation is per document; completeness is derived |
| Finance | `ShipmentCost`, `ShipmentRevenue`, `ShipmentInvoice` | OPEN → PARTIALLY_PAID → SETTLED, or OVERDUE |

## Independent status dimensions

`Shipment` keeps six derived dimensions:

- `freightStatus` — from the linked freight booking
- `customsStatus` — from the customs case
- `transportStatus` — aggregated from transport orders
- `warehouseStatus` — from warehouse movements
- `documentStatus` — from the required-document checklist
- `financeStatus` — from actual costs and invoices

The job `status` remains the overall milestone. A booking can be `ARRIVED` while
customs is `INSPECTION` and transport is `NOT_STARTED`; nothing in the model forces
these to move together.

All dimensions are recomputed only in `refreshShipmentDimensions`
(`lib/workflow-sync.ts`). Every operational change also appends a `ShipmentEvent`
with a `category` (FREIGHT, CUSTOMS, TRANSPORT, WAREHOUSE, DOCUMENTS, FINANCE,
GENERAL) so the timeline and each domain history agree.

## Business rules implemented

- Customs stage transitions are validated; declaration requires a declaration
  number, payment requires a recorded valuation.
- `RELEASED` requires a declaration number, a recorded valuation, a release permit
  reference, and no inspection in REQUESTED/SCHEDULED/IN_PROGRESS.
- `WITHDRAWN` requires a prior release.
- A container cannot move to ASSIGNED/LOADED/GATE_OUT without a shipment, and
  `RETURNED` requires an empty-return timestamp.
- Transport `DELIVERED`/`COMPLETED` requires a delivery proof or a documented
  exception with the person who authorised it.
- A proof of delivery recorded on an `ARRIVED` trip moves it to `DELIVERED`.
- Warehouse receipts never imply customs release.
- Financial close (`POST /api/shipments/:id/close`) is rejected while actual costs
  are unpaid/disputed, invoices are draft or open, customs is not released, or
  transport orders are still active.
- Shared master costs can be allocated to house shipments; allocation shares can
  never exceed 100% of the master cost.
- Duty and tax amounts are recorded as assessed. The system never derives customs
  duties from a fixed percentage.

## LCL consolidation

`FreightBooking` is the master movement. A `Container` belongs to the booking, not
to a customer shipment. Several shipments can point at the same booking and share
containers, while each keeps its own customs case, documents, costs and transport
orders.

## Documents

The baseline checklist comes from direction, transport mode and shipment type
(`baselineDocumentTypes`). Commodity-specific requirements come from the
configurable `RegulatoryRequirement` table — never hardcoded. Expired or rejected
documents count as invalid.

## Finance

Amounts are stored as integer minor units with a currency and an FX rate to EGP.
Profitability uses actual cost and recognised revenue only; estimates are reported
separately. Invoice payment state and cost payment state both feed
`financeStatus`.

## API

| Method | Path | Permission |
| --- | --- | --- |
| POST | `/api/shipments/:id/freight` | `freight.manage` |
| PATCH | `/api/freight-bookings/:id` | `freight.manage` |
| POST | `/api/freight-bookings/:id/containers` | `freight.manage` |
| PATCH | `/api/containers/:id` | `freight.manage` |
| POST | `/api/shipments/:id/customs` | `customs.manage` |
| PATCH | `/api/customs-cases/:id` | `customs.manage` |
| POST | `/api/customs-cases/:id/records` | `customs.manage` |
| POST | `/api/shipments/:id/transport-orders` | `transport.manage` |
| PATCH | `/api/transport-orders/:id` | `transport.manage` |
| POST | `/api/transport-orders/:id/pod` | `transport.manage` |
| POST | `/api/fleet/vehicles` | `fleet.manage` |
| POST | `/api/fleet/drivers` | `fleet.manage` |
| POST | `/api/fleet/warehouses` | `warehouse.manage` |
| POST | `/api/shipments/:id/documents` | `documents.upload` |
| PATCH/DELETE | `/api/documents/:id` | `documents.upload` / `documents.delete` |
| POST | `/api/shipments/:id/costs` | `finance.manage` |
| PATCH/DELETE | `/api/costs/:id` | `finance.manage` |
| POST | `/api/shipments/:id/revenues` | `finance.manage` |
| POST | `/api/shipments/:id/invoices` | `finance.manage` |
| PATCH | `/api/invoices/:id` | `finance.manage` |
| POST | `/api/shipments/:id/warehouse-movements` | `warehouse.manage` |
| POST | `/api/shipments/:id/close` | `shipments.manage_status` |

Customs records use a `recordType` discriminator: `PROCEDURE`, `INSPECTION` or
`PAYMENT`.

## Screens

- `/shipments/[id]` — tabs: Overview, Cargo, Freight & containers, Customs,
  Transport, Documents, Costs & revenue, Tracking.
- `/freight`, `/customs`, `/transport` — operational queues with filters.
- `/fleet` — vehicles, drivers and warehouses.

## Deliberate limitations

- No NAFEZA, CargoX, carrier or shipping-line API integration exists. ACID, UCR,
  CargoX, B/L and AWB values are recorded manually and validated by users.
- Document records store metadata plus an internal file reference. Binary upload
  and authorised download are not implemented yet; do not serve files from
  `public/`.
- Regulatory requirements are configuration, not legal advice. Each requirement
  must be verified with a licensed customs broker before it becomes mandatory.
- Container assignment for LCL is available through the API; the container card in
  the shipment screen currently updates status and return dates only.
