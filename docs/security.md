# Security baseline

- Helmet applies baseline HTTP security headers.
- CORS is restricted to the configured client origin.
- JSON request bodies are capped at 1 MB.
- Environment variables are validated at startup; secrets must not be committed.
- MongoDB connection errors prevent API startup rather than running in a degraded unknown state.
- API errors return a generic response and do not expose stack traces to clients.

## Before production
Implement authenticated identity, server-derived tenant context, RBAC, rate limits, request correlation, structured redacted logging, secret rotation, TLS, backup/restore validation, and security testing. M1 has no authenticated business APIs and the dashboard is a static foundation preview.
