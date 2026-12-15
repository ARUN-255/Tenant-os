const getSubdomain = require("../utils/getSubdomain");
const { findTenantBySubdomain } = require("../tenant/tenantService");

const resolveTenant = async (req, res, next) => {
  try {
    const subdomain = getSubdomain(req.headers.host);

    if (!subdomain) {
      req.tenant = null;
    } else {
      req.tenant = await findTenantBySubdomain(subdomain);
    }

    next();
  } catch (err) {
    next(err);
  }
};

module.exports = resolveTenant;
