// Written by Sonika: Syncs tenant users with users.json, assigns roles, and removes outdated users.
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
const getRoleModel = require("../rbac/Role");

const usersByTenant = require("./users.json");

const seedUsers = async () => {
    try {
        // Connect to master database
        const masterConnection = await connectMasterDb();
        const Tenant = getTenantModel(masterConnection);

        // Fetch active tenants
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

            // Connect to this company's database
            const connection = await getTenantConnection(tenant);

            const User = getUserModel(connection);
            const Role = getRoleModel(connection);

            // Validate roles before modifying existing users
            const usersWithRoles = [];

            for (const user of tenantUsers) {
                const { roleName, ...userData } = user;

                const role = await Role.findOne({
                    name: roleName
                });

                if (!role) {
                    throw new Error(
                        `Role ${roleName} not found for ${tenant.subdomain}. Run rolesSeed.js first.`
                    );
                }

                usersWithRoles.push({
                    ...userData,
                    email: userData.email.toLowerCase(),
                    roleId: role._id,
                    status: "active"
                });
            }

            // Get emails configured in users.json
            const configuredEmails = usersWithRoles.map(
                user => user.email
            );

            // Remove users no longer present in users.json
            const deleteResult = await User.deleteMany({
                email: {
                    $nin: configuredEmails
                }
            });

            console.log(
                `${deleteResult.deletedCount} outdated users removed from ${tenant.subdomain}`
            );

            // Insert or update configured users
            for (const userData of usersWithRoles) {
                await User.updateOne(
                    {
                        email: userData.email
                    },
                    {
                        $set: userData
                    },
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
