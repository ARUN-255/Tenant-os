# Backend

Node.js + Express + Mongoose server for TenantOS.

## Setup & Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file at the **repository root** (`../.env`) using `.env.example` as a guide, and add your `MONGO_URI` and `MASTER_DB_NAME=tenantos_master`.
3. Seed sample tenants into the master database:
   ```bash
   DOTENV_CONFIG_PATH=../.env node src/tenant/tenantSeed.js
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```
   The API will run on `http://localhost:5000` using Node built-in watch mode (`node --watch src/server.js`).
