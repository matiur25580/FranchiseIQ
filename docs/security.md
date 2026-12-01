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
