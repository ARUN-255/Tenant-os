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

const seedRoles = async () => {
    try {
        const masterDb = await connectMasterDb();
        const Tenant = getTenantModel(masterDb);

        const tenants = await Tenant.find({
            status: "active"
        }).select("+connectionString");

        for (const tenant of tenants) {
            const connection = await getTenantConnection(tenant);
            const Role = getRoleModel(connection);

            for (const role of DEFAULT_ROLES) {
                await Role.updateOne(
                    { name: role.name },
                    {
                        $set: {
                            permissions: role.permissions,
                            isSystem: role.isSystem
                        }
                    },
                    { upsert: true, runValidators: true }
                );
            }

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

seedRoles();