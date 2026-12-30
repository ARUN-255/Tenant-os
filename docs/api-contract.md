# TenantOS Week 4 API Contract

Base URL: `/api` (frontend calls `/api/...` only).

## Public Routes (mounted before `resolveTenant`)
| Route | Access & Notes | Owner |
|---|---|---|
| `GET /api/plans` | Public | Dhubail |
| `GET /api/onboarding/check-subdomain` | Public | Sonika |
| `POST /api/onboarding/register` | Public. `{ companyName, subdomain, adminName, email, password, plan }` | Sonika |
| `GET /api/auth/google/start?tenant=` | Public. Starts Google OAuth | Arun |
| `GET /api/auth/google/callback` | Public. Returns to company login with token (existing users only) | Arun |
| `POST /api/webhooks/stripe` | Raw body before `express.json()`. Checks Stripe signature | Arun |
| `POST /api/owner/login` | Public. Platform Owner login | Dhubail |

## Tenant Auth & Security Routes
| Route | Access & Notes | Owner |
|---|---|---|
| `POST /api/auth/login` | `{ email, password, role }`. Wrong role `403`. Returns `{ mfaRequired, tempToken }` if MFA is on | Sonika |
| `POST /api/auth/verify-email` | Verify email token | Sonika |
| `POST /api/auth/forgot-password` | Request password reset email | Sonika |
| `POST /api/auth/reset-password` | Reset password with token | Sonika |
| `POST /api/auth/accept-invite` | Accept workspace invite | Sonika |
| `POST /api/auth/logout` | Revoke current session | Sonika |
| `POST /api/auth/mfa/setup` | Logged-in user | Dhubail |
| `POST /api/auth/mfa/enable` | Logged-in user | Dhubail |
| `POST /api/auth/mfa/disable` | Logged-in user | Dhubail |
| `POST /api/auth/mfa/verify` | `{ tempToken, code }` | Dhubail |
| `GET /api/sessions` | Own active sessions | Sonika |
| `DELETE /api/sessions/:id` | Revoke own session | Sonika |
| `GET /api/sessions/history` | Own login history | Sonika |

## Users, Teams & Departments
| Route | Access & Notes | Owner |
|---|---|---|
| `GET /api/users` | `data:view`. Returns plain array. Optional filters: `q`, `role`, `status`, `page` | Sonika |
| `POST /api/users/invite` | `users:invite` + `enforceSeatLimit` | Sonika |
| `PUT /api/users/:id` | `roles:manage` | Sonika |
| `DELETE /api/users/:id` | `roles:manage` | Sonika |
| `PUT /api/users/:id/role` | `roles:manage` | Sonika |
| `POST /api/users/import` | `users:invite` (CSV import with per-row result) | Sonika |
| `/api/teams` | Read `data:view`; write `teams:manage` | Sonika |
| `/api/departments` | Read `data:view`; write `teams:manage` | Sonika |

## Settings, Audit & Data
| Route | Access & Notes | Owner |
|---|---|---|
| `GET / PUT /api/settings` | `settings:manage` | Sonika |
| `POST /api/settings/transfer-ownership` | Company owner only | Sonika |
| `POST /api/settings/delete-request` | Company owner only | Sonika |
| `POST /api/settings/restore` | `settings:manage` | Sonika |
| `GET /api/audit` | `audit:view` | Sonika |
| `GET /api/audit/export` | `audit:view` (CSV) | Sonika |
| `GET /api/data/export` | `settings:manage` (JSON) | Sonika |
| `POST /api/data/restore` | `settings:manage` | Sonika |

## Billing, Dashboard & Developers
| Route | Access & Notes | Owner |
|---|---|---|
| `GET /api/billing/summary` | `billing:manage` | Dhubail |
| `GET /api/billing/invoices` | `billing:manage` | Dhubail |
| `GET /api/dashboard` | `data:view` | Dhubail |
| `POST /api/billing/checkout` | `billing:manage` | Arun |
| `POST /api/billing/portal` | `billing:manage` | Arun |
| `/api/developer/keys` | `developers:manage` | Dhubail |
| `/api/developer/webhooks` | `developers:manage` | Dhubail |
| `/api/developer/webhooks/:id/deliveries` | `developers:manage` | Dhubail |
| `/api/developer/webhooks/:id/test` | `developers:manage` | Dhubail |
| `GET /api/v1/users` | Header `x-api-key` (per-plan rate limit) | Dhubail |
| `GET /api/v1/teams` | Header `x-api-key` (per-plan rate limit) | Dhubail |

## Platform Owner APIs
| Route | Access & Notes | Owner |
|---|---|---|
| `GET /api/owner/stats` | Platform Owner only | Dhubail |
| `GET / POST /api/owner/tenants` | Platform Owner only | Dhubail |
| `PUT /api/owner/tenants/:id/status` | Platform Owner only | Dhubail |
| `PUT /api/owner/tenants/:id/features` | Platform Owner only | Dhubail |
| `POST /api/owner/tenants/:id/impersonate` | Platform Owner only (15 min, audited) | Dhubail |
| `POST /api/owner/jobs/usage-sync` | Platform Owner only | Dhubail |
