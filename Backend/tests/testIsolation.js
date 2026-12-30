
const path = require("path");
const fs = require("fs");

// Fixed tenant URLs
const COMPANY_A_URL = "http://company-a.localhost:5000";
const COMPANY_B_URL = "http://company-b.localhost:5000";

// Fixed login email
const COMPANY_A_EMAIL = "aarav@company-a.com";

// Read users from the existing seed file
const usersFilePath = path.resolve(
    __dirname,
    "../src/user/users.json"
);

const usersData = JSON.parse(
    fs.readFileSync(usersFilePath, "utf8")
);

// Support array and object-based JSON structures
const seededUsers = Array.isArray(usersData)
    ? usersData
    : Array.isArray(usersData.users)
        ? usersData.users
        : Object.values(usersData).flat();

if (!Array.isArray(seededUsers)) {
    throw new Error("Invalid users.json format");
}

// Get expected Company A users from their email domain
const expectedCompanyAEmails = seededUsers
    .filter(user =>
        user.email.toLowerCase().endsWith("@company-a.com")
    )
    .map(user => user.email.toLowerCase())
    .sort();

// Built-in fetch request helper (no Axios)
const request = async (baseUrl, method, endpoint, data, token) => {
    const response = await fetch(`${baseUrl}${endpoint}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token
                ? { Authorization: `Bearer ${token}` }
                : {})
        },
        ...(data ? { body: JSON.stringify(data) } : {})
    });

    const responseData = await response.json();

    return {
        status: response.status,
        data: responseData
    };
};

const testIsolation = async () => {
    try {
        if (expectedCompanyAEmails.length === 0) {
            throw new Error(
                "No Company A users found in users.json"
            );
        }

        // 1. Login as a Company A user
        const login = await request(
            COMPANY_A_URL,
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

        // 2. Fetch users from Company A
        const companyAResponse = await request(
            COMPANY_A_URL,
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

        // 3. Compare actual users with expected Company A users
        const actualEmails = companyAResponse.data
            .map(user => user.email.toLowerCase())
            .sort();

        const onlyCompanyAUsers =
            actualEmails.length === expectedCompanyAEmails.length &&
            actualEmails.every(
                (email, index) =>
                    email === expectedCompanyAEmails[index]
            );

        if (!onlyCompanyAUsers) {
            console.log("Expected:", expectedCompanyAEmails);
            console.log("Received:", actualEmails);

            throw new Error(
                "Company A received unexpected users."
            );
        }

        console.log("Company A data isolation: PASSED");

        // 4. Try accessing Company B using Company A token
        const companyBResponse = await request(
            COMPANY_B_URL,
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

        // 5. Fetch roles from Company A
        const companyARoles = await request(
            COMPANY_A_URL,
            "GET",
            "/api/roles",
            null,
            token
        );

        if (
            companyARoles.status !== 200 ||
            !Array.isArray(companyARoles.data)
        ) {
            throw new Error(
                `Company A roles request failed: ${companyARoles.status}`
            );
        }

        console.log("Company A roles access: PASSED");

        // 6. Try accessing Company B roles using Company A token
        const companyBRoles = await request(
            COMPANY_B_URL,
            "GET",
            "/api/roles",
            null,
            token
        );

        if (companyBRoles.status !== 403) {
            throw new Error(
                `Expected 403 for Company B roles, received ${companyBRoles.status}`
            );
        }

        console.log("Cross-tenant role access blocked: PASSED");

        console.log("TENANT ISOLATION TEST PASSED");

    } catch (error) {
        console.error(
            "TENANT ISOLATION TEST FAILED:",
            error.message
        );

        process.exitCode = 1;
    }
};

testIsolation();
