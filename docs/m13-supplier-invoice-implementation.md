# M13 implementation — Supplier invoice matching

## API and workflow
- `GET /api/v1/supplier-invoices?page=1&pageSize=25&status=variance_review` — bounded invoice and exception queue.
- `GET /api/v1/supplier-invoices/receipts?purchaseOrderId=...` — tenant-scoped receipt references for an order.
- `GET /api/v1/supplier-invoices/rules` and `PUT /api/v1/supplier-invoices/rules` — read/publish immutable, versioned matching tolerances.
- `POST /api/v1/supplier-invoices` — reconcile supplier invoice lines against an approved order and selected recorded goods receipts.
- `PATCH /api/v1/supplier-invoices/:id/decision` — finance-manager or owner/admin approval-for-export or rejection with rationale.

## Matching and controls
- Supplier, purchase order, receipt ownership, location and currency are validated within the authenticated organization.
- Every invoiced item must exist on the purchase order and quantities cannot exceed selected receipt quantities or ordered quantities.
- Deterministic line-level quantity and unit-price explanations use the versioned tolerance rule active at submission time.
- Duplicate supplier invoice references are prevented per tenant/supplier; duplicate line items are rejected.
- Material variances require independent finance review and a rationale; submitters cannot review their own invoice.
- Decisions use status/version compare-and-set and append-only event/audit records.
- A finance_manager role is supported for invoice review.

## Boundaries
Approval means eligible for export review only. The workflow does not initiate payment, connect to banks, provide tax advice, post accounting entries or settle supplier balances. Unlike currencies are never aggregated.

## Verification
Pure policy tests cover exact matching, over-receipt, unmatched items, price variance and tolerance bounds. Full CI and database-backed API integration tests are required before merge.
