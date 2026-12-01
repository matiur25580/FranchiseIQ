# Architecture

FranchiseIQ is a TypeScript monorepo with a React/Vite web client and an Express API. The API is versioned under /api/v1; MongoDB access is isolated behind the Mongoose connection module.

## Runtime boundaries
- Client: React 19 + TypeScript + Vite, development port 5174.
- API: Express 4 + TypeScript, port 4100.
- Persistence: MongoDB 7 via Mongoose 8.
- Configuration: validated once at process startup with Zod.

## Planned domain modules
1. Identity, organization tenancy and permissions.
2. Franchise agreements, territory and branch onboarding.
3. Location operations, workforce and inventory.
4. Royalty calculation, financial reporting and reconciliation.
5. Compliance inspections, corrective actions and evidence.
6. Regional analytics and network performance intelligence.

The M1 interface uses illustrative sample data only; no production franchise records or metrics are implied.

## M5 — Performance intelligence
Location performance records capture a bounded reporting window, currency, gross/net sales, transactions, labor/waste cost, and customer satisfaction basis points. The score is versioned and deterministic: equal-weighted margin, labor-efficiency, waste-efficiency and satisfaction components, each bounded to 0–100. Regional filtering returns tenant-scoped records; currencies are not combined.

## M6 — Support operations
Support cases link to a tenant franchisee and optionally one of its locations. Priority assigns a target response window (critical 4h, high 24h, normal 72h, low 120h). Active-member assignment, lifecycle transitions, comments with visibility and event history support internal partner operations.
