# FranchiseIQ M4 — Assurance and regional intelligence

## Inspection templates and execution
- Owner, admin and regional-manager roles publish versioned inspection templates. A template version contains unique question keys, weighted questions, critical-control flags and remediation guidance.
- Active locations can be scheduled against an active template. The inspection records the template version used, so later template versions do not change historical inspection context.
- Every question must receive exactly one response: compliant, finding or not applicable. Weighted score is `round(earned applicable weight / total applicable weight × 100)`. A failed critical control forces `critical` risk regardless of the overall score; otherwise score bands are low (80–100), moderate (60–79), high (0–59). An all-not-applicable inspection is rejected.
- Failed answers generate corrective actions with priority derived from the critical flag and question weight.

## Corrective actions
- Actions are tenant/location/inspection scoped and can be assigned only to active organization members.
- Lifecycle: open → in progress → submitted for verification → verified or rework; rework → in progress; verified → closed.
- Assigned members can start and submit actions with a secure evidence reference. Owner/admin/regional managers perform verification, request rework and close. Reviewer notes are required for verification/rework.

## Evidence boundary
Evidence is stored as opaque reference metadata (`vault://`, `s3://` or `gs://` reference). This milestone does not upload, parse, download or serve files, and does not validate external storage object permissions.

## Regional intelligence
`GET /api/v1/intelligence/regions` returns tenant-scoped regional measures: franchisee count, total/active locations, completed inspection count, average inspection score, critical inspections, open corrective actions, and gross sales/royalty totals grouped by currency. Draft and disputed financial periods are excluded. No currency conversion is performed.

## API outline
| Method | Endpoint | Purpose |
|---|---|---|
| GET/POST | `/inspection-templates` | List/publish versioned templates |
| POST | `/locations/:id/inspections` | Schedule an inspection |
| GET | `/inspections` and `/inspections/:id` | List/read inspections |
| POST | `/inspections/:id/submit` | Submit answers, calculate score and generate actions |
| GET | `/corrective-actions` | List tenant actions |
| PATCH | `/corrective-actions/:id/assign` | Assign an active member |
| PATCH | `/corrective-actions/:id/status` | Progress, submit, verify, rework or close |
| GET | `/intelligence/regions` | Regional performance scorecard |

All routes use M2 authentication and server-derived organization scope. No payment, regulatory certification, external inspection integration or production deployment is implied.
