<!-- rbac-audit.md: results of the RBAC audit for the Viewer, Manager and Admin roles. Written by Dhubail Akmed. -->

# RBAC Audit: Roles and Permissions

## What was tested
Each role of company-a may do only what its permissions allow. `requirePermission` reads the role from the company's own database on every request and returns 403 `{ "error": "Permission denied" }` when the permission is missing.

## How it was tested
Script: `tools/rbac-audit/rbacTest.js`. It logs in as the Viewer, Manager and Admin of company-a through dev login and calls the users, roles and feature routes.

Run: start the server, then `node tools/rbac-audit/rbacTest.js`.

## Results (28 Dec 2026)

| # | Role | Request | Expected | Result |
|---|---|---|---|---|
| 1 | Viewer | GET /api/users | 200 | PASS |
| 2 | Viewer | invite a user | 403 | PASS |
| 3 | Viewer | toggle a feature flag | 403 | PASS |
| 4 | Manager | invite a Viewer | 201 | PASS |
| 5 | Manager | change a user's role | 403 | PASS |
| 6 | Manager | create a role | 403 | PASS |
| 7 | Manager | toggle a feature flag | 403 | PASS |
| 8 | Admin | create a custom role | 201 | PASS |
| 9 | Admin | assign the custom role | 200 | PASS |
| 10 | Admin | toggle a feature flag | 200 | PASS |
| 11 | Admin | company-a token on company-b | 403 | PASS |
| 12 | none | no token | 401 | PASS |

All 12 tests passed.

## Notes
- Dev login has no password. It is for testing only.
- The audit creates one invited user and one custom role in company-a on every run.