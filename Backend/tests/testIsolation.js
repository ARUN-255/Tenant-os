
require("dotenv").config();

const axios = require("axios");

const BASE_URL = process.env.API_BASE_URL || "http://localhost:5000";

const tenantA = {
    host: process.env.TEST_TENANT_A_HOST,
    email: process.env.TEST_TENANT_A_EMAIL
};

const tenantB = {
    host: process.env.TEST_TENANT_B_HOST,
    email: process.env.TEST_TENANT_B_EMAIL
};

const request = (host, method, path, data, token) => {
    return axios({
        baseURL: BASE_URL,
        method,
        url: path,
        data,
        headers: {
            Host: host,
            ...(token
                ? { Authorization: `Bearer ${token}` }
                : {})
        },
        validateStatus: () => true
    });
};

const testIsolation = async () => {
    try {
        if (!tenantA.host || !tenantB.host ||
            !tenantA.email || !tenantB.email) {
            throw new Error(
                "Set both tenant hosts and test emails in your local environment."
            );
        }

        const loginA = await request(
            tenantA.host,
            "post",
            "/api/auth/dev-login",
            { email: tenantA.email }
        );

        const loginB = await request(
            tenantB.host,
            "post",
            "/api/auth/dev-login",
            { email: tenantB.email }
        );

        if (loginA.status !== 200 || !loginA.data.token) {
            throw new Error("Tenant A login failed.");
        }

        if (loginB.status !== 200 || !loginB.data.token) {
            throw new Error("Tenant B login failed.");
        }

        const correctAccess = await request(
            tenantA.host,
            "get",
            "/api/users",
            null,
            loginA.data.token
        );

        const incorrectAccess = await request(
            tenantB.host,
            "get",
            "/api/users",
            null,
            loginA.data.token
        );

        console.log(
            "Tenant A can access its users:",
            correctAccess.status === 200 &&
            Array.isArray(correctAccess.data)
        );

        console.log(
            "Tenant A token rejected by Tenant B:",
            incorrectAccess.status === 403
        );

        if (
            correctAccess.status !== 200 ||
            !Array.isArray(correctAccess.data) ||
            incorrectAccess.status !== 403
        ) {
            throw new Error("Tenant isolation test failed.");
        }

        console.log("Tenant isolation test passed.");

    } catch (error) {
        console.error("Isolation test failed:", error.message);
        process.exitCode = 1;
    }
};

testIsolation();
