//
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

const getUserModel = require("./User");
const usersByTenant = require("./users.json");

const seedUsers = async () => {
    try {
        const masterConnection = await connectMasterDb();
        const Tenant = getTenantModel(masterConnection);

        const tenants = await Tenant.find({
            status: "active"
        }).select("+connectionString");

        for (const tenant of tenants) {
            const tenantUsers = usersByTenant[tenant.subdomain];

            if (!tenantUsers || tenantUsers.length === 0) {
                console.log(
                    `No sample users configured for ${tenant.subdomain}. Skipping.`
                );
                continue;
            }

            const connection = await getTenantConnection(tenant);
            const User = getUserModel(connection);

            for (const user of tenantUsers) {
                await User.updateOne(
                    { email: user.email.toLowerCase() },
                    { $set: user },
                    {
                        upsert: true,
                        runValidators: true
                    }
                );
            }

            console.log(
                `${tenantUsers.length} users seeded for ${tenant.subdomain}`
            );
        }

        console.log("Tenant-wise user seeding completed.");

    } catch (error) {
        console.error("User seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        await closeAllTenantConnections();
    }
};

seedUsers();
