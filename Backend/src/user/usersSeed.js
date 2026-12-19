const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../../../.env")
});

console.log("MONGO_URI loaded:", !!process.env.MONGO_URI);
const { connectMasterDb } = require("../config/masterDb");
const getTenantModel = require("../tenant/Tenant");

const {
    getTenantConnection,
    closeAllTenantConnections
} = require("../config/tenantConnections");

const getUserModel = require("./User");
const users = require("./users.json");

const seedUsers = async () => {
    try {
        const masterConnection = await connectMasterDb();
        const Tenant = getTenantModel(masterConnection);

        const tenants = await Tenant.find({
            status: "active"
        }).select("+connectionString");

        if (tenants.length === 0) {
            console.log("No active tenants found.");
            return;
        }

        for (const tenant of tenants) {
            const connection = await getTenantConnection(tenant);
            const User = getUserModel(connection);

            for (const user of users) {
                await User.updateOne(
                    { email: user.email.toLowerCase() },
                    { $set: user },
                    { upsert: true, runValidators: true }
                );
            }

            console.log(`Users seeded for tenant: ${tenant.subdomain}`);
        }

        console.log("User seeding completed.");
    } catch (error) {
        console.error("User seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await closeAllTenantConnections();
    }
};

seedUsers();
