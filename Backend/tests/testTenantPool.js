//Tests tenant connection pooling by verifying connection reuse for the same tenant and separate database connections for different tenants. Written by Sonika.
require("dotenv").config();

const { connectMasterDb } = require("../src/config/masterDb");
const getTenantModel = require("../src/tenant/Tenant");

const {
    getTenantConnection,
    closeAllTenantConnections
} = require("../src/config/tenantConnections");

const testTenantPool = async () => {
    try {
        const masterConnection = await connectMasterDb();
        const Tenant = getTenantModel(masterConnection);

        const tenants = await Tenant.find({
            status: "active"
        }).select("+connectionString");

        if (tenants.length < 2) {
            throw new Error(
                "At least two active tenants are required for this test."
            );
        }

        const tenantA = tenants[0];
        const tenantB = tenants[1];

        const connectionA1 = await getTenantConnection(tenantA);
        const connectionA2 = await getTenantConnection(tenantA);
        const connectionB = await getTenantConnection(tenantB);

        console.log(
            "Same tenant reuses connection:",
            connectionA1 === connectionA2
        );

        console.log(
            "Different tenants use different connections:",
            connectionA1 !== connectionB
        );

        if (connectionA1 !== connectionA2 || connectionA1 === connectionB) {
            throw new Error("Tenant connection pool test failed.");
        }

        console.log("Tenant connection pool test passed.");
    } catch (error) {
        console.error("Tenant pool test failed:", error.message);
        process.exitCode = 1;
    } finally {
        await closeAllTenantConnections();
    }
};

testTenantPool();
