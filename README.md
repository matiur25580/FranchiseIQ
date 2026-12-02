## M3 commercial operations
- Franchise agreement metadata and versioned royalty schedules.
- Validated financial periods with deterministic royalty calculation and reviewer lifecycle.
- Location workforce shifts and inventory catalogue/stock movement primitives.

# FranchiseIQ

**Enterprise Franchise Operations & Performance Intelligence Platform**

FranchiseIQ is designed for franchise headquarters, regional managers and franchise operators who need a consistent view of multi-location performance, onboarding, commercial operations and compliance.

## M1 foundation
- React + TypeScript + Vite and Express + TypeScript workspaces.
- MongoDB/Mongoose lifecycle, validated environment, security baseline, Docker, CI and documentation.
- Responsive dashboard shell with illustrative sample data.

## M2 identity and franchise network delivered\n- Organization registration/login, tenant-scoped membership, franchisee and location registry.\n\n## M3 commercial operations\n- Franchise agreement metadata, effective-dated royalty schedules, financial-period submissions and reconciliation.\n- Workforce shift planning and location inventory/stock movement primitives.
- npm workspaces monorepo with React 19 + TypeScript + Vite and Express + TypeScript.
- MongoDB/Mongoose connection lifecycle and Zod-validated environment configuration.
- Helmet, restricted CORS, JSON payload limits, centralized errors and versioned API health endpoint.
- Responsive franchise network command dashboard shell with clearly illustrative sample data.
- Dockerfiles, Docker Compose, GitHub Actions CI, architecture/security docs and product roadmap.

## M4 assurance and intelligence
- Versioned inspection templates, weighted compliance scoring, critical-risk escalation and automatically generated corrective actions.
- Evidence reference metadata, assigned remediation, reviewer verification and rework lifecycle.
- Regional KPI scorecards with explainable inspection, corrective-action and multi-currency financial measures.

## Local development
Requirements: Node.js 22+, npm, and MongoDB 7+.

1. Copy .env.example to .env.
2. Start MongoDB locally or run docker compose up -d mongo.
3. Run npm install.
4. Run npm run dev.

Client: http://localhost:5174 · API: http://localhost:4100/api/v1 · Health: http://localhost:4100/api/v1/health

## Validation
- npm run typecheck
- npm test
- npm run build

## Product scope and limitations
The M1 dashboard is a static UI foundation populated with illustrative data. It does not yet authenticate users, store franchise records, calculate royalties, manage agreements, or provide operational/compliance workflows. Those capabilities are staged in the roadmap. No external integration, payment processing, or deployment is included.

See docs/architecture.md, docs/security.md, and docs/roadmap.md.


## M5 performance intelligence
- Immutable location KPI snapshots and deterministic, versioned scorecards for margin, labor efficiency, waste efficiency and customer satisfaction.
- Period-based location scorecards with regional filters and transparent metric definitions.

## M6 franchisee support operations
- Tenant-scoped support cases linked to franchisees and locations, severity-based SLA targets, member assignment and lifecycle management.
- Append-only case messages/activity and open, overdue, critical and resolved support summaries.


## M7 — Supplier and procurement operations
- Tenant-scoped supplier directory with unique supplier codes, contacts, lead-time metadata and active/inactive lifecycle.
- Location-bound purchase orders referencing active supplier and existing tenant inventory items; line-level quantities, minor-unit costs, currency and deterministic totals.
- Guarded draft → submitted → approved → partially received → received lifecycle, with cancellation where permitted and reviewer approval.
- Supplier deactivation is blocked while submitted, approved or partially received orders remain open.

## M8 — Goods receipt and replenishment intelligence
- Partial goods receipts tied to approved purchase orders; receipt codes are unique within the organization.
- Accepted quantities update the existing location inventory balance and append inventory movement records.
- Replenishment recommendations subtract outstanding approved purchase-order quantities from the reorder gap; recommendations never create orders automatically.
- No supplier portal, EDI, external purchasing, payment, invoice matching, delivery tracking, or automated reordering is claimed.


## M9 — Workforce attendance governance
- Attendance records linked to confirmed/completed shifts, with present, late, partial and no-show outcomes, actual work intervals and break deductions.
- Submitted → approved/disputed review lifecycle, independent review, correction and resubmission of disputed records, plus audit events.
- One attendance record per tenant shift; organization and shift/member/location scope are derived and validated server-side.

## M10 — Labor utilization intelligence
- Date-window reporting for scheduled hours, approved actual hours, hour variance, attendance rate, late arrivals, no-shows and review completion.
- Location-level breakdown and pending/disputed review disclosure; only approved records contribute actual-hour measures.
- Operational planning analytics only: no payroll, wage calculation, biometric attendance, geofencing or legal time-clock certification.
