
const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../../.env")
});

const axios = require("axios");

const BASE_URL =
    process.env.API_BASE_URL || "http://localhost:5000";

// Use the actual tenant hostnames configured in your project.
const COMPANY_A_HOST = process.env.TEST_TENANT_A_HOST;
const COMPANY_B_HOST = process.env.TEST_TENANT_B_HOST;

const COMPANY_A_EMAIL = process.env.TEST_TENANT_A_EMAIL;

const request = async (host, method, url, data, token) => {
    return axios({
        baseURL: BASE_URL,
        method,
        url,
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
        if (!COMPANY_A_HOST || !COMPANY_B_HOST || !COMPANY_A_EMAIL) {
            throw new Error(
                "Missing tenant host or Company A test email in .env"
            );
        }

        // 1. Login as a Company A user.
        const login = await request(
            COMPANY_A_HOST,
            "POST",
            "/api/auth/dev-login",
            { email: COMPANY_A_EMAIL }
        );

       if (login.status !== 200 || !login.data.token) {
    console.log("Login response:", login.data);

    throw new Error(
        `Company A login failed: ${login.status}`
    );
}

        const token = login.data.token;

        console.log("Company A login: PASSED");

        // 2. Use Company A token on Company A.
        const companyAResponse = await request(
            COMPANY_A_HOST,
            "GET",
            "/api/users",
            null,
            token
        );

        if (
            companyAResponse.status !== 200 ||
            !Array.isArray(companyAResponse.data)
        ) {
            throw new Error(
                `Company A users request failed: ${companyAResponse.status}`
            );
        }

        console.log("Company A users access: PASSED");
        const actualEmails = companyAResponse.data.map(user =>
    user.email.toLowerCase()
);

const expectedEmails = process.env.TEST_TENANT_A_USERS
    .split(",")
    .map(email => email.trim().toLowerCase());

const companyBEmails = process.env.TEST_TENANT_B_USERS
    .split(",")
    .map(email => email.trim().toLowerCase());

const onlyCompanyAUsers = actualEmails.every(email =>
    expectedEmails.includes(email) &&
    !companyBEmails.includes(email)
);

if (!onlyCompanyAUsers) {
    throw new Error("Company A received unexpected users.");
}

        // 3. Use the same Company A token on Company B.
        const companyBResponse = await request(
            COMPANY_B_HOST,
            "GET",
            "/api/users",
            null,
            token
        );

        if (companyBResponse.status !== 403) {
            throw new Error(
                `Expected 403 for Company B, received ${companyBResponse.status}`
            );
        }

        console.log("Cross-tenant access blocked: PASSED");
        console.log("Tenant isolation test PASSED");

    } catch (error) {
        console.error("Tenant isolation test FAILED:", error.message);
        process.exitCode = 1;
    }
};

testIsolation();
