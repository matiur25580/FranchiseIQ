# FranchiseIQ M2 — Identity and network registry

## Delivered
- Organization creation and sign-in with salted Node.js scrypt password hashes and HMAC-signed, expiring access tokens.
- Active-user lookup on every authenticated request; role is reloaded from persistence rather than trusted from client-supplied data.
- Organization-scoped member administration for owner/admin roles.
- Tenant-scoped franchisee directory with partner code uniqueness, contact metadata, status and pagination/search.
- Tenant-scoped location registry linked to a franchisee, with region/timezone/address metadata and guarded onboarding status transitions.
- Dashboard counts and append-only audit events for organization, member, franchisee and location changes.
- Responsive authenticated React workspace for partner and location management.

## API outline
- POST /api/v1/auth/register
- POST /api/v1/auth/login
- GET /api/v1/auth/me
- GET/POST /api/v1/members
- GET/POST /api/v1/franchisees
- GET/POST /api/v1/locations
- PATCH /api/v1/locations/:id/status
- GET /api/v1/dashboard
- GET /api/v1/audit (owner/admin)

All protected business queries derive organizationId from the authenticated database user. No endpoint accepts a tenant ID as an authorization input.

## Security and limitations
Passwords use scrypt with a per-user random salt. Access tokens expire after eight hours and are signed using JWT_SECRET. Configure a unique high-entropy secret before any shared deployment. This milestone uses a single-organization-per-user membership model; invitations, multi-organization switching, refresh-token rotation, password reset/MFA, rate limiting, agreement/royalty processing, payment handling, and evidence file storage remain out of scope. Audit records are append-only at the API layer, not tamper-proof against privileged database operators.

## Validation
CI runs server/client TypeScript checks, API tests and production builds on Node.js 22.
