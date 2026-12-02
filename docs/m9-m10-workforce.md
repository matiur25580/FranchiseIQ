# FranchiseIQ M9/M10 — Workforce attendance and labor intelligence

## M9 attendance APIs

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/locations/:id/attendance?from=<ISO>&to=<ISO>` | Confirmed/completed shift register with attendance and review state | Authenticated tenant member |
| POST | `/workforce-shifts/:id/attendance` | Submit one attendance record for a confirmed/completed shift | Owner/admin/regional-manager/franchise-manager |
| PATCH | `/workforce-attendance/:id/review` | Approve or dispute with reviewer rationale | Owner/admin/regional-manager; submitter cannot review |
| PATCH | `/workforce-attendance/:id/resubmit` | Correct and resubmit a disputed record while retaining review history | Owner/admin/regional-manager/franchise-manager |

Attendance outcomes are present, late, partial or no-show. Non-no-show records require actual start/end times and break minutes. A unique organization/shift key prevents duplicate records. Review history and audit events capture decisions. No biometric, GPS or self-service clock punch is implemented.

## M10 labor intelligence

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/workforce/intelligence?from=<ISO>&to=<ISO>&locationId=<optional>` | Scheduled vs approved actual hours, variance, attendance, late/no-show and review measures | Authenticated tenant member |

Date windows must be positive and no longer than 93 days. Scheduled intervals are clipped to the reporting window. Only approved attendance contributes actual hours and exception rates; pending/disputed records are separately disclosed. This is operational workforce intelligence, not payroll, wage calculation, overtime pay, biometric verification or statutory timekeeping.
