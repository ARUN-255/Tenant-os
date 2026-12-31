
const { connectMasterDb } = require("../config/masterDb");
const getTenantModel = require("./Tenant");
const provisionTenant = require("./provisionTenant");

// Reserved subdomains
const RESERVED_SUBDOMAINS = [
    "www",
    "api",
    "admin",
    "app",
    "mail",
    "support",
    "help",
    "login",
    "register",
    "onboarding",
    "dashboard",
    "billing",
    "settings",
    "auth",
    "owner",
    "static"
];

// Validate subdomain
const isValidSubdomain = (subdomain) => {
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(
        subdomain
    );
};

// Validate strong password
const isStrongPassword = (password) => {
    return (
        typeof password === "string" &&
        password.length >= 12 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password)
    );
};

// GET /api/onboarding/check-subdomain
const checkSubdomain = async (req, res) => {
    try {
        const subdomain = String(
            req.query.subdomain || ""
        ).trim().toLowerCase();

        if (!subdomain || !isValidSubdomain(subdomain)) {
            return res.status(400).json({
                available: false,
                message: "Enter a valid subdomain"
            });
        }

        if (RESERVED_SUBDOMAINS.includes(subdomain)) {
            return res.status(200).json({
                available: false,
                message: "This subdomain is reserved"
            });
        }

        const masterDb = await connectMasterDb();
        const Tenant = getTenantModel(masterDb);

        const existingTenant = await Tenant.findOne({
            subdomain
        });

        if (existingTenant) {
            return res.status(200).json({
                available: false,
                message: "Subdomain is already taken"
            });
        }

        return res.status(200).json({
            available: true,
            message: "Subdomain is available"
        });

    } catch (error) {
        console.error("Subdomain check failed:", error.message);

        return res.status(500).json({
            message: "Unable to check subdomain availability"
        });
    }
};

// POST /api/onboarding/register
const registerCompany = async (req, res) => {
    try {
        const {
            companyName,
            subdomain,
            adminName,
            email,
            password
        } = req.body;

        // Required fields
        if (
            !companyName ||
            !subdomain ||
            !adminName ||
            !email ||
            !password
        ) {
            return res.status(400).json({
                message: "All registration fields are required"
            });
        }

        const normalizedSubdomain = String(subdomain)
            .trim()
            .toLowerCase();

        const normalizedEmail = String(email)
            .trim()
            .toLowerCase();

        // Validate subdomain
        if (!isValidSubdomain(normalizedSubdomain)) {
            return res.status(400).json({
                message: "Invalid subdomain format"
            });
        }

        if (RESERVED_SUBDOMAINS.includes(normalizedSubdomain)) {
            return res.status(400).json({
                message: "This subdomain is reserved"
            });
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        // Validate password strength
        if (!isStrongPassword(password)) {
            return res.status(400).json({
                message:
                    "Password must contain at least 12 characters, " +
                    "one uppercase letter, one lowercase letter, " +
                    "one number and one special character"
            });
        }

        // Check company name and admin name
        if (
            typeof companyName !== "string" ||
            !companyName.trim() ||
            typeof adminName !== "string" ||
            !adminName.trim()
        ) {
            return res.status(400).json({
                message: "Valid company and admin names are required"
            });
        }

        // Check duplicate subdomain again during registration
        const masterDb = await connectMasterDb();
        const Tenant = getTenantModel(masterDb);

        const existingTenant = await Tenant.findOne({
            subdomain: normalizedSubdomain
        });

        if (existingTenant) {
            return res.status(409).json({
                message: "Subdomain is already registered"
            });
        }

        // Provision company and first Admin
        const result = await provisionTenant({
            companyName: companyName.trim(),
            subdomain: normalizedSubdomain,
            adminName: adminName.trim(),
            email: normalizedEmail,
            password
        });

        // Send email verification
        let verificationEmailSent = false;

        try {
            const { sendMail } = require("../services/mailer");

            const frontendUrl =
                process.env.APP_BASE_URL ||
                "http://localhost:5173";

            const verificationUrl =
                `${frontendUrl}/verify-email` +
                `?tenant=${encodeURIComponent(normalizedSubdomain)}` +
                `&token=${encodeURIComponent(result.verificationToken)}`;

            await sendMail({
                to: normalizedEmail,
                subject: "Verify your TenantOS account",
                html: `
                    <h2>Welcome to TenantOS!</h2>
                    <p>Hello ${adminName.trim()},</p>
                    <p>Your company workspace has been created.</p>
                    <p>Please verify your email address:</p>
                    <a href="${verificationUrl}">
                        Verify Email
                    </a>
                    <p>This verification link expires in 24 hours.</p>
                `
            });

            verificationEmailSent = true;

        } catch (mailError) {
            console.error(
                "Verification email could not be sent:",
                mailError.message
            );
        }

        return res.status(201).json({
            message: "Company registered successfully",
            company: {
                name: result.tenant.name,
                subdomain: result.tenant.subdomain,
                plan: "free"
            },
            admin: {
                name: result.adminUser.name,
                email: result.adminUser.email,
                emailVerified: false
            },
            verificationEmailSent
        });

    } catch (error) {
        console.error("Company registration failed:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Company or email already exists"
            });
        }

        return res.status(500).json({
            message: "Company registration failed",
            error: error.message
        });
    }
};

module.exports = {
    checkSubdomain,
    registerCompany
};
