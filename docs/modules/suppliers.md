# Suppliers and carriers

Permissions: `suppliers.view`, `suppliers.create`, `suppliers.update`,
`suppliers.delete` (deactivate).

## Behaviour

- One registry for suppliers, carriers, freight forwarders, customs brokers and
  transport companies, distinguished by `type`.
- List at `/suppliers` with pagination, search and type/status filters.
- Detail at `/suppliers/[id]` shows contact data and the 10 most recent shipments.
- Delete is a soft delete (`deletedAt`, status `INACTIVE`); historical shipments
  keep their supplier reference.
- Codes are generated as `SUP-YYYYMMDD-XXXX` when not supplied.

## API

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/api/suppliers` | `suppliers.view` |
| `POST` | `/api/suppliers` | `suppliers.create` |
| `GET` | `/api/suppliers/:id` | `suppliers.view` |
| `PATCH` | `/api/suppliers/:id` | `suppliers.update` |
| `DELETE` | `/api/suppliers/:id` | `suppliers.delete` |

Query parameters: `search`, `type`, `status`, `page`, `pageSize`.

Audit actions: `CREATE_SUPPLIER`, `UPDATE_SUPPLIER`, `DELETE_SUPPLIER`.

## Files

- `app/api/suppliers/route.ts`, `app/api/suppliers/[id]/route.ts`
- `lib/data/suppliers.ts`
- `components/dashboard/supplier-form.tsx`, `suppliers-manager.tsx`, `supplier-detail.tsx`
