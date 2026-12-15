# TenantOS

White-label multi-tenant B2B SaaS internship project built with MongoDB, Express, React, Node.js, Mongoose, and React Router.

## Project Structure

- `Backend/` — Express API, Master DB connection, tenant resolution middleware, and tenant config endpoints
- `Frontend/` — React + Vite multi-tenant UI with subdomain routing and dynamic tenant branding
- `docs/` — Architecture, database, and testing notes

## Setup & Run

### 1. Environment Variables
Create a single `.env` file in the **root folder** of the repository based on `.env.example`:
```bash
cp .env.example .env
```
Add your MongoDB Atlas `MONGO_URI` and `MASTER_DB_NAME=tenantos_master`.

### 2. Backend Setup & Seed
```bash
cd Backend
npm install
DOTENV_CONFIG_PATH=../.env node src/tenant/tenantSeed.js
npm run dev
```
The backend runs on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd Frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.

## Local Subdomain Testing

- `http://company-a.localhost:5173` — Active tenant (Company A theme & branding, API returns `200`)
- `http://company-b.localhost:5173` — Active tenant (Company B theme & branding, API returns `200`)
- `http://company-c.localhost:5173` — Inactive/suspended tenant (API returns `403`)
- `http://company-x.localhost:5173` — Unknown tenant (API returns `404` / Unknown Company page)
