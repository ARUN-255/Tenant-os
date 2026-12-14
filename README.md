# TenantOS — Dual-Interface Enterprise Multi-Tenant B2B SaaS Control Plane

A complete, responsive **React.js + JavaScript (ES6+) + JSX + Vite + Tailwind CSS v4 + React Router DOM + Framer Motion** dual-interface multi-tenant SaaS application for **TenantOS**, styled with a **Snow White (`#FFFAFA`)** & selective fruit-inspired accent system (`#8BCB62` Kiwi Green, `#E94B5B` Strawberry Red, `#F5AD38` Mango Orange, `#526BD6` Blueberry Blue, `#9564C8` Grape Purple).

---

## Dual-Interface Architecture

### 1. Authentication (`/login`, `/register`, `/forgot-password`)
- Protected route groups separating Platform Administrators and Customer Workspace Users.
- Role-aware session routing across **Super Admin**, **Workspace Admin**, **Operations Manager**, and **Read-Only Viewer** roles.
- Self-service organization registration provisioning an isolated customer workspace on signup.

### 2. Platform Administrator Interface (`/admin/*` · `AdminLayout`)
Restricted strictly to **Super Admins**:
- **Overview (`/admin`)** — Global KPI telemetry, analytics chart, tenant health matrix, and live audit stream.
- **Tenants (`/admin/tenants`)** — Searchable/filterable tenant registry, suspension/reactivation, and details drawer.
- **Provisioning (`/admin/provisioning`)** — Multi-step provisioning wizard with isolation mode selection and live execution tracker.
- **Architecture (`/admin/architecture`)** — Interactive `RLS-SHARED`, `SCHEMA-PER-TENANT`, and `DEDICATED-CELL` topology & edge routing visualizer.
- **Access Control (`/admin/access-control`)** — Global RBAC role matrix editor and operator roster.
- **Branding (`/admin/branding`)** — Platform white-label studio across registered organizations.
- **Billing (`/admin/billing`)** — Platform subscriptions, billing calculator, payment method modal, and global invoices.
- **Usage & Metering (`/admin/usage-metering`)** — Aggregate usage area chart, quota monitoring, and CSV export.
- **Security (`/admin/security`)** — Cross-tenant isolation boundary simulator, security policies, and audit trail.
- **Documentation (`/admin/documentation`)** — Searchable platform architecture handbook.
- **Settings (`/admin/settings`)** — Control-plane identity, defaults, notification settings, and sample data reset.

### 3. Client / Tenant Workspace Portal (`/workspace/*` · `TenantLayout`)
Strictly scoped to the authenticated customer's own organization:
- **Dashboard (`/workspace`)** — Organization-specific KPIs, quota usage trend, billing summary, and workspace activity.
- **Team & Members (`/workspace/team`)** — Member roster, role assignments, and invitations (`ADMIN` gated).
- **Usage & Metering (`/workspace/usage`)** — Organization API, seat, and storage quotas with CSV export.
- **Billing & Invoices (`/workspace/billing`)** — Self-service subscription tiers, cost estimator, payment method, and organization invoices.
- **White-Label Branding (`/workspace/branding`)** — Organization logo, palette presets, typography, and live portal preview.
- **Workspace Settings (`/workspace/settings`)** — Organization profile, alert toggles, and session sign-out.
- **Support & Docs (`/workspace/support`)** — Customer workspace guides and organization-scoped support tickets.

---

## Frontend-Only & Backend Integration Layer (`/frontend/src/services`)

This repository contains the **frontend React.js application only**. No backend server, database connection, or credential handling lives here. All UI components and contexts communicate exclusively through `/frontend/src/services/*.js`.

- **`src/services/httpClient.js`** — Centralized `apiRequest(endpoint, options, mockHandler)` wrapper driven by `VITE_API_BASE_URL` and `VITE_USE_MOCK_API` (defaults to standalone mock mode when no backend URL is set).
- **`src/services/apiContracts.js`** — Complete `API_ENDPOINTS` map and `API_CONTRACTS` request/response specifications for authentication, platform admin, and client workspace APIs.
- **Route Guards (`src/components/auth/ProtectedRoutes.jsx`)** — Client-side navigation and role-based UI rendering placeholders only. Real session authentication, RBAC enforcement, and cross-tenant isolation must be enforced on backend APIs.

---

## Local Development Setup (VS Code)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs locally at `http://localhost:5173`.

---

## Verification Commands

```bash
cd frontend
npm run lint
npm run build
```
