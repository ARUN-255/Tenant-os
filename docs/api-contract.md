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
