// Seeds the default Admin, Manager, and Viewer roles with their permissions into each active company's database. Written by Sonika.

const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../../../.env")
});

const { connectMasterDb } = require("../config/masterDb");
const getTenantModel = require("../tenant/Tenant");

const {
    getTenantConnection,
    closeAllTenantConnections
} = require("../config/tenantConnections");

const getRoleModel = require("./Role");
const { DEFAULT_ROLES } = require("./permissionEngine");

// Seed default roles into one tenant database
const seedRolesForTenant = async (connection) => {
    if (!connection) {
        throw new Error("Tenant database connection is required");
    }

    const requiredRoles = [
        "Admin",
        "Manager",
        "Employee",
        "Viewer"
    ];

    const availableRoles = DEFAULT_ROLES.map(role => role.name);

    const missingRoles = requiredRoles.filter(
        role => !availableRoles.includes(role)
    );

    if (missingRoles.length > 0) {
        throw new Error(
            `Missing default roles: ${missingRoles.join(", ")}. ` +
            "Coordinate with Dhubail to update permissionEngine.js."
        );
    }

    const Role = getRoleModel(connection);

    for (const role of DEFAULT_ROLES) {
        await Role.updateOne(
            { name: role.name },
            {
                $set: {
                    permissions: role.permissions,
                    isSystem: true
                }
            },
            {
                upsert: true,
                runValidators: true
            }
        );
    }

    return Role;
};

// Seed all existing active tenants
const seedRoles = async () => {
    try {
        const masterDb = await connectMasterDb();
        const Tenant = getTenantModel(masterDb);

        const tenants = await Tenant.find({
            status: "active"
        }).select("+connectionString");

        for (const tenant of tenants) {
            const connection = await getTenantConnection(tenant);

            await seedRolesForTenant(connection);

            console.log(`Roles seeded: ${tenant.subdomain}`);
        }

        console.log("Default role seeding completed.");
    } catch (error) {
        console.error("Role seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await closeAllTenantConnections();
    }
};

if (require.main === module) {
    seedRoles();
}

module.exports = {
    seedRoles,
    seedRolesForTenant
};
