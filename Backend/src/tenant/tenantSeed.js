
// Seeds sample tenants into the Master Database.
// Author: Sonika

require("dotenv").config({ path: require("path").resolve(__dirname, "../../../.env") });

const path = require("path");

const {
    connectMasterDb,
    getMasterDB
} = require("../config/masterDb");

const getTenantModel = require("./Tenant");

// Read sample tenants
const tenants = require(
    path.resolve(__dirname, "../../scripts/seed/tenants.json")
);

// Generate database-specific connection string
const buildTenantConnectionString = (databaseName) => {

    const uri = process.env.MONGO_URI;

    if (!uri) {
        throw new Error("MONGO_URI is missing");
    }

    const parsedUri = new URL(uri);

    parsedUri.pathname = `/${databaseName}`;

    return parsedUri.toString();
};

// Seed tenants into Master Database
const seedTenants = async () => {

    let connection;

    try {

        // 1. Connect to Master Database
        await connectMasterDb();

        // 2. Get Master Database connection
        connection = getMasterDB();

        console.log(
            `Master Database Connected: ${process.env.MASTER_DB_NAME}`
        );

        // 3. Register Tenant model on Master Database
        const Tenant = getTenantModel(connection);

        // 4. Insert or update sample tenants
        for (const tenantData of tenants) {

            const {
                databaseName,
                ...tenantFields
            } = tenantData;

            const connectionString =
                buildTenantConnectionString(databaseName);

            await Tenant.findOneAndUpdate(
                {
                    subdomain: tenantFields.subdomain
                },
                {
                    $set: {
                        ...tenantFields,
                        connectionString,
                         branding: {
                           primaryColor: tenantFields.color,
                           logoUrl: tenantFields.logoUrl
                       }
                    }
                },
                {
                upsert: true,
                returnDocument: 'after',
                runValidators: true
                }
            );

            console.log(
                `Tenant saved: ${tenantFields.name} (${tenantFields.subdomain})`
            );
        }

        console.log("\nTenant seeding completed!");

    } catch (error) {

        console.error(
            "Tenant Seeding Error:",
            error.message
        );

        process.exitCode = 1;

    } finally {

        // 5. Close Master Database connection
        if (connection && connection.readyState === 1) {
            await connection.close();
            console.log("Master Database connection closed.");
        }

    }
};

seedTenants();
