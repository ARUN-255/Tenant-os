// resolveTenant.js: finds the company from the request address and attaches it to req.tenant. Written by Dhubail Akmed.

const getSubdomain = require("../utils/getSubdomain");

// Fake list for Days 3-4. On Day 5 this is replaced by Sonika's findTenantBySubdomain.
const fakeTenants = [
  {
    name: "Company A",
    subdomain: "company-a",
    connectionString: "mongodb://localhost:27017/company_a",
    color: "#2563eb",
    logoUrl: "",
    status: "active",
  },
  {
    name: "Company B",
    subdomain: "company-b",
    connectionString: "mongodb://localhost:27017/company_b",
    color: "#16a34a",
    logoUrl: "",
    status: "active",
  },
  {
    name: "Company C",
    subdomain: "company-c",
    connectionString: "mongodb://localhost:27017/company_c",
    color: "#dc2626",
    logoUrl: "",
    status: "inactive",
  },
];

function findFakeTenant(subdomain) {
  return fakeTenants.find((t) => t.subdomain === subdomain) || null;
}

function resolveTenant(req, res, next) {
  const subdomain = getSubdomain(req.headers.host);
  req.tenant = subdomain ? findFakeTenant(subdomain) : null;
  next();
}

module.exports = resolveTenant;