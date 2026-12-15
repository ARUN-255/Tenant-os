// resolveTenant.js: finds the company from the request address, blocks unknown or inactive companies, and sets req.tenant. Written by Dhubail Akmed.

const getSubdomain = require("../utils/getSubdomain");
const { findTenantBySubdomain } = require("../tenant/tenantService");

// Small cache so the database is not asked on every request (5 minutes)
const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map();

function getFromCache(subdomain) {
  const entry = cache.get(subdomain);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(subdomain);
    return null;
  }
  return entry.tenant;
}

async function resolveTenant(req, res, next) {
  try {
    const subdomain = getSubdomain(req.headers.host);
    if (!subdomain) {
      return res.status(404).json({ error: "Tenant not found" });
    }

    let tenant = getFromCache(subdomain);

    if (!tenant) {
      const found = await findTenantBySubdomain(subdomain);
      if (!found) {
        return res.status(404).json({ error: "Tenant not found" });
      }
      // works with a Mongoose document or a plain object
      tenant = typeof found.toObject === "function" ? found.toObject() : found;
      cache.set(subdomain, { tenant, expiresAt: Date.now() + CACHE_TTL_MS });
    }

    // only active companies are allowed through
    if (tenant.status !== "active") {
      return res.status(403).json({ error: "Tenant is inactive" });
    }

    req.tenant = tenant;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = resolveTenant;