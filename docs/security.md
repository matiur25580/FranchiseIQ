# Security baseline

- Helmet applies baseline HTTP security headers.
- CORS is restricted to the configured client origin.
- JSON request bodies are capped at 1 MB.
- Environment variables are validated at startup; secrets must not be committed.
- MongoDB connection errors prevent API startup rather than running in a degraded unknown state.
- API errors return a generic response and do not expose stack traces to clients.

## Before production
Implement authenticated identity, server-derived tenant context, RBAC, rate limits, request correlation, structured redacted logging, secret rotation, TLS, backup/restore validation, and security testing. M1 has no authenticated business APIs and the dashboard is a static foundation preview.

## M3 commercial controls
- Commercial records are scoped to the authenticated organization; franchisee, agreement, location and member references are validated against that tenant.
- Agreement document references are opaque metadata only. No upload or document retrieval endpoint is provided.
- Financial period values use integer minor currency units and a versioned schedule snapshot; status changes are role-gated and audited. A `paid` status records a reconciliation reference only and does not initiate a payment.
- Workforce overlap checks and inventory non-negative stock guards are enforced by the API. Stock movements are append-only at the API layer, not tamper-proof against privileged database operators.

## M4 assurance controls
- Inspection templates are versioned and copied by reference/version into each scheduled inspection; scoring uses weighted applicable responses and critical-question escalation.
- Evidence references are opaque metadata constrained to supported reference schemes. No upload, parsing, download or document-serving endpoint is implemented.
- Corrective actions are tenant-scoped, assigned only to active organization members, and require evidence before submission for reviewer verification. Only owner/admin/regional manager roles may verify, request rework or close actions.
- Regional intelligence aggregates only authenticated-tenant records. Sales and royalty values remain grouped by currency; no exchange-rate conversion or external financial reporting is claimed.

## M5 performance data
- KPI snapshots are tenant/location scoped and only active locations can submit records.
- Unique location/reporting-window indexes prevent duplicate snapshots; model version and score breakdown are stored with each record.
- Currency is retained as supplied; no FX conversion or external source ingestion is implied.

## M6 franchisee support
- Cases validate franchisee and optional location ownership inside the authenticated tenant.
- Assignment is restricted to active organization members; case status changes are role/assignee gated and audited.
- Messages and case events are append-only at the API layer. SLA due dates derive deterministically from priority; no email/SMS delivery or external ticketing is included.


## M7 supplier and procurement controls
- Supplier, purchase order, location and inventory item references are scoped to the authenticated organization; location inventory is validated against the selected tenant location.
- Supplier codes, purchase-order codes and receipt codes have organization-scoped unique indexes.
- Purchase-order state changes are allow-listed and approval is restricted to owner/admin/regional-manager roles.
- Supplier deactivation is blocked while non-terminal purchase orders remain. All supplier/order/receipt mutations emit organization-scoped audit events.

## M8 receiving and stock integrity
- Receipts are accepted only for approved or partially received orders and cannot exceed the outstanding quantity on any order line.
- Receipts update only inventory items at the purchase-order location and create stock movement records with the receipt reference.
- Replenishment reads only tenant inventory and approved/partially received purchase orders; it is a deterministic advisory and does not automatically place orders.
- Goods receipt creation runs in a MongoDB transaction: the receipt, inventory increments, append-only stock movements, purchase-order received quantities/status and audit event commit or roll back together. Concurrent receipt attempts are re-evaluated after transaction write conflicts; organization-scoped unique receipt codes reject duplicate submissions.
- MongoDB transactions require a replica set or sharded cluster. The local Docker Compose MongoDB runs as a single-node replica set; production MongoDB deployments must provide transaction-capable replica-set topology. Standalone MongoDB is not supported for receipt processing.


## M9 workforce attendance
- Attendance and shift records are tenant-scoped; the API derives organization membership from the authenticated user and validates shift ownership.
- A unique organization/shift index prevents duplicate attendance submissions. Attendance is limited to confirmed/completed shifts and actual intervals are bounded by a 12-hour tolerance around the scheduled shift.
- Submitted attendance requires an independent owner/admin/regional-manager review; disputed records retain review history when corrected and resubmitted. Mutations emit audit events.
- This is manager-entered operational data, not biometric or geolocation verification.

## M10 labor intelligence
- Reporting queries are tenant-scoped and bounded to a 93-day window. Scheduled intervals are clipped to the requested period.
- Only approved attendance contributes actual hours, lateness and no-show measures. Pending and disputed records are separately disclosed.
- Reports are operational estimates and do not calculate wages, overtime pay, payroll liabilities or statutory compliance.
