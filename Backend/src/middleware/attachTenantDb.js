// attachTenantDb.js: puts the company's own database connection on req.tenantDb. Written by Dhubail Akmed.

const { getTenantConnection } = require("../config/tenantConnections");

async function attachTenantDb(req, res, next) {
  try {
    // resolveTenant already blocks unknown and inactive companies
    if (!req.tenant) {
      return res.status(404).json({ error: "Tenant not found" });
    }
    req.tenantDb = await getTenantConnection(req.tenant);
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = attachTenantDb;