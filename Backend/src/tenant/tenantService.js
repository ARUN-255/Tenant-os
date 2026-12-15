

// Finds tenant records using their subdomain. Author: Sonika

const {
    getMasterDB
} = require("../config/masterDb");

const getTenantModel = require("./Tenant");

const findTenantBySubdomain = async (subdomain) => {

    if (!subdomain) {
        return null;
    }

    const normalizedSubdomain =
        subdomain.trim().toLowerCase();

    const Tenant = getTenantModel(getMasterDB());

    const tenant = await Tenant.findOne({
        subdomain: normalizedSubdomain
    }).select("+connectionString");

    return tenant;
};

module.exports = {
    findTenantBySubdomain
};
