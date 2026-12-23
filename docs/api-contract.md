# API Contract

## Week 1 — Tenant Branding Config

### `GET /api/tenant/config`
- **Middleware:** `resolveTenant`
- **Response (200):** `{ name, subdomain, color, logoUrl }` (never exposes `connectionString`)
- **Unknown company:** `404` `{ "error": "Tenant not found" }`
- **Inactive company:** `403` `{ "error": "Tenant is inactive" }`

---

## Week 2 — Multi-Tenant Isolation, Auth & Dynamic Theming

### Routes
1. **`POST /api/auth/dev-login`** (testing only, no password yet)
   - **Middleware:** `resolveTenant` -> `attachTenantDb`
   - **Request Body:** `{ "email": "user@company.com" }`
   - **Response (200):** `{ "token": "<JWT>" }`
   - **Errors:** `404` unknown tenant, `403` inactive tenant, `404`/`400` user not found

2. **`GET /api/users`**
   - **Middleware:** `resolveTenant` -> `attachTenantDb` -> `requireAuth`
   - **Headers:** `Authorization: Bearer <TOKEN>`
   - **Response (200):** Array of users from the current tenant's own database (`req.tenantDb`)
   - **Errors:** `401` missing/invalid token, `403` token belongs to another tenant (`token.tenant !== req.tenant.subdomain`)

### Authentication & Middleware Contracts (Backend)
- **JWT Payload:** `{ userId, tenant }` where `tenant` is `req.tenant.subdomain`
- **`signToken({ userId, tenant })` & `verifyToken(token)`:** `Backend/src/auth/token.js` (uses `JWT_SECRET` from `.env`)
- **`requireAuth`:** `Backend/src/auth/requireAuth.js` — verifies `Authorization: Bearer TOKEN`, returns `401` on missing/invalid token, returns `403` if `token.tenant !== req.tenant.subdomain`, attaches `req.user`
- **`attachTenantDb`:** `Backend/src/middleware/attachTenantDb.js` — runs after `resolveTenant`, calls `getTenantConnection(req.tenant)`, sets `req.tenantDb`

### Database Connection Pool & Models (Backend)
- **`getTenantConnection(tenant)` & `closeAllTenantConnections()`:** `Backend/src/config/tenantConnections.js` — reuses one Mongoose connection per tenant subdomain (`maxPoolSize: 10`)
- **`getUserModel(connection)`:** `Backend/src/user/User.js` — binds the `User` model (`name`, `email`) strictly to `connection` (`req.tenantDb`). Never use the global `mongoose.model()` for company data.

### Frontend Context, Theme & Component Contracts
- **`useTenant()`:** `Frontend/src/context/TenantProvider.jsx` — returns `{ tenant, loading, error }`
- **`applyTheme({ color, logoUrl })`:** `Frontend/src/utils/applyTheme.js` — updates CSS variables `--primary-color` and `--logo-url` on `document.documentElement`
- **`LoginPage({ name, logoUrl })`:** `Frontend/src/pages/LoginPage.jsx` — props only, uses shared `Button`, `Input`, `Card`
- **`UnknownCompanyPage({ message })`:** `Frontend/src/pages/UnknownCompanyPage.jsx` — props only, uses shared `Card`
---

## Week 3 — RBAC, Users & Feature Flags Contract

### Permissions (`PERMISSIONS` in `Backend/src/rbac/permissionEngine.js`)

| Permission | Description |
| --- | --- |
| `data:view` | View tenant data, users, and roles |
| `data:edit` | Edit tenant data |
| `users:invite` | Invite new users to the tenant |
| `billing:manage` | Manage tenant billing settings (used in Week 4) |
| `roles:manage` | Create/edit custom roles, assign roles to users, and toggle feature flags |

### Default Roles (`DEFAULT_ROLES`)

Default roles have `isSystem: true` and **cannot be edited** (`PUT /api/roles/:id` returns `400`).

| Role | Permissions |
| --- | --- |
| `Admin` | `data:view`, `data:edit`, `users:invite`, `billing:manage`, `roles:manage` |
| `Manager` | `data:view`, `data:edit`, `users:invite` |
| `Viewer` | `data:view` |

Custom roles are created by an Admin using any subset of the five permissions above.

### Middleware Order

Every protected tenant route must execute middleware in this exact order:

```
resolveTenant -> attachTenantDb -> requireAuth -> requirePermission("<perm>")
```

- Token payload remains `{ userId, tenant }`.
- Permissions are loaded fresh from `req.tenantDb` on every request so role changes take effect immediately.
- Missing permission returns `403 Forbidden` with `{ "error": "Permission denied" }`.

### Safety Rules

1. **No privilege escalation:** Nobody can grant or assign a role containing a permission they do not hold themselves.
2. **No self-role-change:** Nobody can change their own role.
3. **Frontend 403 handling:** Any `403` response on a protected page renders `AccessDeniedPage({ message })`.

### Endpoints

#### Auth
- `GET /api/auth/me` — Guard: `requireAuth`
  - Returns `200 OK`: `{ user, role, permissions }`
  - Frontend uses `can("roles:manage")` from `useAuth()`.

#### Roles
- `GET /api/roles` — Guard: `data:view`
  - Lists all roles in the active tenant database.
- `POST /api/roles` — Guard: `roles:manage`
  - Creates a custom role (`name`, `permissions` validated against `PERMISSIONS`).
- `PUT /api/roles/:id` — Guard: `roles:manage`
  - Updates a custom role. Default roles (`isSystem: true`) return `400 Bad Request`.

#### Users
- `GET /api/users` — Guard: `data:view`
  - Returns users with `id`, `name`, `email`, `role`, and `status` (`active` or `invited`).
- `POST /api/users/invite` — Guard: `users:invite`
  - Creates a user with `status: "invited"` and returns `201 Created`. Returns `409 Conflict` if email already exists.
- `PUT /api/users/:id/role` — Guard: `roles:manage`
  - Updates a user's `roleId`. Enforces both safety rules above.

#### Feature Flags
- Starter flags per company: `reports`, `dataExport`, `apiAccess`.
- `GET /api/features` — Guard: `requireAuth` (any logged-in user)
  - Returns feature flags for the active tenant.
- `PUT /api/features/:key` — Guard: `roles:manage`
  - Body: `{ "enabled": true | false }`. Updates the flag for the active tenant.
