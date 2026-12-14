// app.js: Configures Express middleware, health check, and tenant routes. Written by Arun.
const express = require('express');
const cors = require('cors');
const tenantRoutes = require('./tenant/tenantRoutes');

const app = express();

app.use(cors());
app.use(express.json());

//Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'TenantOS Backend' });
});

//TODO (Day 4/5): Plug in Dhubail's resolveTenant middleware before /api/tenant
app.use('/api/tenant', tenantRoutes);

module.exports = app;

