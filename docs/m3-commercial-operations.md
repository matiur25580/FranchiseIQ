# FranchiseIQ M3 — Commercial operations

## Agreements and royalty schedules
- Tenant-scoped agreement metadata includes partner, unique reference, effective term, renewal notice, currency and opaque document reference.
- Agreement activation is guarded by effective dates.
- Royalty schedules are versioned and effective-dated. Supported bases: gross sales, net sales and flat fee per active location.
- Percentage rates use integer basis points; money is stored in integer minor currency units.

## Financial periods
- A period requires an active agreement covering its entire date window and active locations belonging to the selected franchisee.
- Royalty is calculated deterministically from the effective schedule version and stored with a schedule-version snapshot.
- Lifecycle: draft → submitted → approved/disputed; disputed → submitted; approved → paid (reconciliation only). Approval, dispute and reconciliation require owner/admin/regional-manager role. A payment reference is required to mark a period paid; the API does not move funds.

## Workforce and inventory
- Location shifts require an active in-tenant location and active organization member; overlapping scheduled/confirmed shifts are rejected.
- Shift lifecycle: scheduled → confirmed → completed or cancelled.
- Inventory catalog is scoped to tenant/location with unique per-location SKU, reorder level and on-hand quantity.
- Stock adjustments are signed integer movements with mandatory reason; negative stock is rejected. Movement records and audit events provide an operational ledger.

## API outline
| Method | Endpoint | Purpose |
|---|---|---|
| GET/POST | `/agreements` | List/create agreement metadata |
| PATCH | `/agreements/:id/status` | Activate, expire or terminate |
| GET/POST | `/agreements/:id/royalty-schedules` | Read/add schedule versions |
| GET/POST | `/franchisees/:id/financial-periods` | Read/create royalty periods |
| PATCH | `/financial-periods/:id/status` | Submit, approve, dispute or reconcile |
| GET | `/workforce-members` | List active tenant members for shift assignment |\n| GET/POST | `/locations/:id/shifts` | Read/schedule workforce shifts |
| PATCH | `/workforce-shifts/:id/status` | Confirm, complete or cancel a shift |
| GET/POST | `/locations/:id/inventory` | Read/create inventory items |
| POST | `/inventory/:id/movements` | Record a stock adjustment |
| GET | `/inventory/:id/movements` | Read the stock movement ledger |

All endpoints use the M2 authenticated session middleware and derive organization scope from the persisted user. Document references are metadata only: no file upload, parsing or serving is implemented. No royalty payment, payroll or supplier integration is claimed.
