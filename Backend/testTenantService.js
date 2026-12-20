//Tests tenant lookup functionality by checking existing and non-existing tenant subdomains in the Master Database and verifying their details. Written by Sonika.
require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const {
    connectMasterDb,
    getMasterDB
} = require("./src/config/masterDb");

const {
    findTenantBySubdomain
} = require("./src/tenant/tenantService");

async function testTenants() {

    let connection;

    try {

        connection = await connectMasterDb();

        const testCases = [
            "company-a",
            "company-b",
            "company-c",
            "company-x"
        ];

        for (const subdomain of testCases) {

            const tenant =
                await findTenantBySubdomain(subdomain);

            if (!tenant) {

                console.log(
                    `${subdomain}: Tenant not found`
                );

            } else {

                console.log({
                    name: tenant.name,
                    subdomain: tenant.subdomain,
                    status: tenant.status
                });

            }
        }

    } catch (error) {

        console.error(error.message);
        process.exitCode = 1;

    } finally {

        if (connection) {
            await connection.close();
        }

    }
}

testTenants();