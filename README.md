# TenantOS

White-label multi-tenant B2B SaaS internship project built with MongoDB, Express, React, Node.js, Mongoose, Styled Components, and React Router.

## Project Structure

- `Backend/` — Express API, Master DB connection, Mongoose tenant connection pool (`tenantConnections.js`), tenant resolution middleware, user model & seed, and tenant config endpoints
- `Frontend/` — React + Vite multi-tenant UI with `TenantProvider` context, dynamic CSS-variable theming (`--primary-color`, `--logo-url`), responsive Stitch `LoginPage`, and shared UI components (`Button`, `Input`, `Card`)
- `docs/` — Architecture, database, API contract, and testing notes

## Setup & Run

### 1. Environment Variables
Create a `.env` file in the **root folder** of the repository based on `.env.example`:
```bash
cp .env.example .env
```
Add your MongoDB Atlas `MONGO_URI`, `MASTER_DB_NAME=tenantos_master`, and `JWT_SECRET` (placeholder value is fine for local dev).

### 2. Backend Setup & Seed
```bash
cd Backend
npm install
node src/tenant/tenantSeed.js
npm run dev
```
The backend runs on `http://localhost:5000`.

### 3. Run the Tenant Connection Pool Test (Week 2)
```bash
cd Backend
node tests/testTenantPool.js
```
Verifies that requests for the same tenant reuse the same Mongoose connection and different tenants use separate database connections.

### 4. Frontend Setup
```bash
cd Frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.

## API Routes Overview

| Route | Status | Description |
| --- | --- | --- |
| `GET /api/health` | Ready | Service health check |
| `GET /api/tenant/config` | Ready | Returns branding config (`name`, `subdomain`, `color`, `logoUrl`) for the active subdomain |
| `POST /api/auth/dev-login` | Pending | Issues a test JWT for the tenant (waiting on `authController` / `authRoutes`) |
| `GET /api/users` | Pending | Returns users for `req.tenantDb` behind `requireAuth` (waiting on `attachTenantDb` / `requireAuth`) |

## Local Subdomain & Theme Check

Open both active subdomains with the exact same React codebase to verify dynamic theming and logos:

- `[http://company-a.localhost:5173/login](http://company-a.localhost:5173/login)` — Company A (`#2458C7`, `/logos/company-a.png`, API returns `200`)
- `[http://company-b.localhost:5173/login](http://company-b.localhost:5173/login)` — Company B (`#B83232`, `/logos/company-b.png`, API returns `200`)
- `[http://company-c.localhost:5173/login](http://company-c.localhost:5173/login)` — Inactive/suspended tenant (API returns `403`)
- `[http://company-x.localhost:5173/login](http://company-x.localhost:5173/login)` — Unknown tenant (API returns `404`)
