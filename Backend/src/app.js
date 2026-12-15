// app.js: Configures Express middleware, health check, and tenant routes. Written by Arun.
const express = require('express');
const cors = require('cors');
const resolveTenant = require('./middleware/resolveTenant');
const tenantRoutes = require('./tenant/tenantRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'TenantOS Backend' });
});

// Resolve tenant from subdomain before handling tenant routes
app.use('/api/tenant', resolveTenant, tenantRoutes);

module.exports = app;
