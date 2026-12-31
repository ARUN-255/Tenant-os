// app.js: Configures Express middleware, health check, and tenant routes. Written by Arun.
const express = require('express');
const cors = require('cors');
const resolveTenant = require('./middleware/resolveTenant');
const tenantRoutes = require('./tenant/tenantRoutes');
const attachTenantDb = require('./middleware/attachTenantDb');
const authRoutes = require('./auth/authRoutes');
const userRoutes = require('./user/userRoutes');
const roleRoutes = require('./rbac/roleRoutes');
const featureRoutes = require('./features/featureRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'TenantOS Backend' });
});

// Resolve tenant from subdomain before handling tenant routes
app.use('/api/tenant', resolveTenant, tenantRoutes);
app.use('/api/auth', resolveTenant, attachTenantDb, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/features', featureRoutes);

module.exports = app;
