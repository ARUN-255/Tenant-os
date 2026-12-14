<!-- README.MD: Project overview, folder map, setup, and local testing guide for TenantOS. Written by Arun. -->

# TenantOS

A white-label, multi-tenant B2B SaaS platform built with React, Node.js, Express, and MongoDB. Each tenant organization is dynamically identified via its subdomain and receives custom branding (name, primary theme color, and logo).

## Folder Map

- `Frontend/` - React + Vite client application with subdomain routing (`react-router-dom`) and `/api` dev proxy
- `Backend/` - Node.js + Express server exposing health and tenant configuration endpoints
- `docs/` - API contracts (`api-contract.md`), database notes, design sketches, and test plans
- `scripts/` - Database seed files (`scripts/seed/`)

## Prerequisites

- Node.js (v18+ recommended)
- npm

## Installation & Setup

1. **Clone the repository and install dependencies:**
```bash
# Install Backend dependencies
cd Backend && npm install

# Install Frontend dependencies
cd ../Frontend && npm install