# M13 — Supplier Invoice Matching & Exception Governance

## Outcome
Reconcile supplier invoices against approved purchase orders and recorded goods receipts without moving money or replacing accounting controls.

## Acceptance criteria
- Register tenant-scoped invoice metadata linked to supplier, purchase order, and receipt records.
- Validate supplier, currency, item, quantity, unit price, tax/fee metadata, and invoice reference against source records.
- Calculate deterministic line/total variances with explicit configurable tolerances and versioned matching rules.
- Classify as matched, variance-review, blocked, approved-for-export, or rejected; never infer payment.
- Require finance-role review and rationale for material variances.
- Prevent duplicate supplier invoice references per tenant and guard concurrent decisions.
- Provide paginated exception queues, match explanations, audit history, and tests for over-receipt, currency mismatch, duplicates, and tenant boundaries.

## Boundaries
No payment initiation, bank connectivity, tax advice, accounting posting, or automatic settlement. Never aggregate unlike currencies.