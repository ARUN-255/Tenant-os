// tenantController.js: Handles tenant configuration API responses. Written by Arun.
const getTenantConfig = (req, res) => {
  if (!req.tenant) {
    return res.status(404).json({ error: 'Tenant not found' });
  }

  if (req.tenant.status && req.tenant.status !== 'active') {
    return res.status(403).json({ error: 'Tenant account is inactive' });
  }

  return res.status(200).json({
    name: req.tenant.name,
    subdomain: req.tenant.subdomain,
    color: req.tenant.color,
    logoUrl: req.tenant.logoUrl,
  });
};

module.exports = { getTenantConfig };
