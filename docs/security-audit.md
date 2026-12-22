<!-- security-audit.md: results of the cross-tenant security audit for the Mid-Project Review. Written by Dhubail Akmed. -->

# Security Audit: Cross-Tenant Token Test

## What was tested
A JWT from Tenant A (company-a) must not work on Tenant B (company-b). The token carries `{ userId, tenant }`. `requireAuth` compares `token.tenant` with `req.tenant.subdomain` and blocks a mismatch.

## How it was tested
Script: `tools/security-audit/crossTenantTest.js`. It gets a token for a company-a user through the dev login route, then calls `GET /api/users` with different Host headers.

Run: start the server, then `node tools/security-audit/crossTenantTest.js`.

## Results

| Test | Request | Expected | Result |
|---|---|---|---|
| 1 | company-a token on company-a | 200 | PASS (200) |
| 2 | same token on company-b | 403 | PASS (403) |
| 3 | no token on company-a | 401 | PASS (401) |

All tests passed.

## Notes
- Dev login has no password. It is for testing only and must be replaced by a real login.
- Company data is read only through the request's own database connection (`req.tenantDb`), so a request for company-b cannot read company-a's database.