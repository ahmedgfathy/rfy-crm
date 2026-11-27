# Customers

Permissions: `customers.view`, `customers.create`, `customers.update`,
`customers.delete` (deactivate).

## Behaviour

- List at `/customers` with server-side pagination (20/page), search across name,
  code, email, phone and company name, plus a status filter.
- Create/edit in a modal. Contacts and addresses are replaced atomically inside a
  transaction when submitted.
- Detail at `/customers/[id]` shows contact persons, addresses, identifiers, notes
  and the 10 most recent shipments.
- Delete is a soft delete: `deletedAt` is set, status becomes `INACTIVE`, and the
  row stays available for historical shipments and audit references.
- Codes are generated as `CUS-YYYYMMDD-XXXX` when not supplied; uniqueness is
  enforced by the database.

## API

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/api/customers` | `customers.view` |
| `POST` | `/api/customers` | `customers.create` |
| `GET` | `/api/customers/:id` | `customers.view` |
| `PATCH` | `/api/customers/:id` | `customers.update` |
| `DELETE` | `/api/customers/:id` | `customers.delete` |

Query parameters: `search`, `status`, `page`, `pageSize`.

Every mutation writes an audit record (`CREATE_CUSTOMER`, `UPDATE_CUSTOMER`,
`DELETE_CUSTOMER`) with the actor and request metadata.

## Files

- `app/api/customers/route.ts`, `app/api/customers/[id]/route.ts`
- `lib/data/customers.ts`
- `lib/dto.ts` (`CustomerDto`, `toCustomerDto`)
- `components/dashboard/customer-form.tsx`, `customers-manager.tsx`, `customer-detail.tsx`
