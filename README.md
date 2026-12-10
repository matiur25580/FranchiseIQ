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

1. Copy .env.example to .env. The example JWT secret is a development-only placeholder; production startup rejects missing, known-default, and recognizable placeholder values. Supply a unique random JWT_SECRET of at least 32 characters from your production secret manager.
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


---

## Product brief and intended users
FranchiseIQ serves franchise headquarters, franchise owners, regional managers, location operators, finance teams, HR/workforce coordinators, compliance officers and supplier/procurement teams. It provides a governed operating view across franchise network management, commercial terms, location performance, staffing, inventory, compliance and support.

## Enterprise capability map
- Franchisee/location registry and versioned agreement/royalty schedule metadata.
- Period submissions, deterministic royalty calculations and independent reconciliation review.
- Workforce shift planning, attendance governance and labor utilization reporting.
- Inventory movements, supplier purchase orders, partial goods receipt and replenishment recommendations.
- Versioned inspections, corrective actions, regional KPI scorecards and franchisee support SLAs.

## Architecture and quality
React/TypeScript/Vite, Express/TypeScript and MongoDB/Mongoose with Zod validation and tenant-aware APIs. Preserve effective-dated commercial rules, integer minor-unit currency handling, independent approvals and append-only inventory/audit movements. Run typecheck, tests and build; verify CI independently.

## Financial and operational boundaries
Royalty and KPI calculations are deterministic operational estimates based on submitted source records, not audited statements or tax advice. Inventory replenishment suggestions do not create orders automatically. Attendance metrics are not payroll, biometric timekeeping or legal time-clock certification. Evidence references are metadata only unless secure document storage is implemented. No payment processing, supplier EDI or external franchise integrations are implied.

## Illustrative dashboard gallery
The following 12 vertically arranged panels are **illustrative mockups** using fictional franchise locations and metrics, not captured production screenshots or live financial data.

![FranchiseIQ twelve illustrative dashboard screens](docs/assets/dashboard-gallery.svg)

1. **Franchise network overview** — Network footprint, location health and pending actions.
2. **Franchisee and location registry** — Franchisee onboarding, location details and lifecycle.
3. **Agreement and royalty schedules** — Versioned agreements, effective dates and royalty terms.
4. **Financial period reconciliation** — Submitted financial periods, deterministic calculation and review.
5. **Location workforce operations** — Shift planning, attendance and location staffing.
6. **Inventory and stock movements** — Catalog, purchase orders, receipts and replenishment signals.
7. **Compliance inspection workspace** — Versioned inspections, weighted findings and critical-risk flags.
8. **Corrective action tracking** — Assigned remediation, evidence references and reviewer verification.
9. **Regional KPI scorecards** — Comparable location indicators with transparent methodology.
10. **Franchisee support center** — Support cases, SLA targets, messages and resolution.
11. **Supplier procurement operations** — Supplier directory, approval workflow and goods receipt.
12. **Attendance and labor utilization** — Approved hours, attendance outcomes and utilization reporting.

## Roadmap and production readiness
The milestone sections above remain the source of truth for delivered capabilities. Future candidates include secure supplier portals, accounting/POS/HRIS integrations, notification delivery, controlled evidence storage, advanced regional benchmarking, observability and disaster-recovery exercises. These are not claimed as implemented.


## Dependency security
- Mongoose is maintained on the patched 8.24.10 line to address published query-sanitization and projection-sanitization advisories.
- Vite is maintained on the patched 6.4.6 line to address the critical Vite dev-server remote-code-execution advisory.
- CI runs an npm audit gate and fails for high or critical dependency advisories. Because this repository currently has no committed package lock, the audit evaluates the resolved dependency tree from the manifests; deterministic lockfile adoption remains a separate follow-up.
- Production startup rejects the built-in development JWT secret, missing secrets, and recognizable placeholders. Use a unique, randomly generated secret from a production secret manager; do not commit production credentials.
