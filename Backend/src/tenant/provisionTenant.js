
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const { connectMasterDb } = require("../config/masterDb");
const { getTenantConnection } = require("../config/tenantConnections");

const getTenantModel = require("./Tenant");
const getUserModel = require("../user/User");
const { seedRolesForTenant } = require("../rbac/rolesSeed");

// Generate a separate database URI for every company
const createTenantConnectionString = (databaseName) => {
    const masterUri = process.env.MONGO_URI;

    if (!masterUri) {
        throw new Error("MONGO_URI is not configured");
    }

    const url = new URL(masterUri);
    url.pathname = `/${databaseName}`;

    return url.toString();
};

// Provision a new company workspace
const provisionTenant = async (data) => {
    const {
        companyName,
        subdomain,
        adminName,
        email,
        password
    } = data;

    const masterDb = await connectMasterDb();
    const Tenant = getTenantModel(masterDb);

    let createdTenant = null;

    try {
        const normalizedSubdomain = subdomain
            .trim()
            .toLowerCase();

        const normalizedEmail = email
            .trim()
            .toLowerCase();

        // Check duplicate subdomain
        const existingTenant = await Tenant.findOne({
            subdomain: normalizedSubdomain
        });

        if (existingTenant) {
            throw new Error("Subdomain is already registered");
        }

        // Generate unique company database name
        const databaseName = `tenant_${normalizedSubdomain}`;

        const connectionString =
            createTenantConnectionString(databaseName);

        // Create company in master database
        createdTenant = await Tenant.create({
            name: companyName,
            subdomain: normalizedSubdomain,
            connectionString,
            status: "active",
            plan: "free",
            branding: {
                primaryColor: "#2458C7",
                logoUrl: ""
            },
            color: "#2458C7",
            logoUrl: "",
            settings: {
                timezone: "Asia/Kolkata",
                currency: "INR",
                dateFormat: "DD/MM/YYYY",
                passwordPolicy: {},
                requireMFA: false
            }
        });

        // Connect to newly created company database
        const tenantDb = await getTenantConnection({
            subdomain: normalizedSubdomain,
            connectionString
        });

        // Create default roles
        const Role = await seedRolesForTenant(tenantDb);

        const adminRole = await Role.findOne({
            name: "Admin"
        });

        if (!adminRole) {
            throw new Error("Default Admin role was not created");
        }

        // Hash admin password
        const passwordHash = await bcrypt.hash(password, 12);

        // Generate email verification token
        const verificationToken = crypto
            .randomBytes(32)
            .toString("hex");

        const verificationTokenHash = crypto
            .createHash("sha256")
            .update(verificationToken)
            .digest("hex");

        const User = getUserModel(tenantDb);

        // Create first company administrator
        const adminUser = await User.create({
            name: adminName,
            email: normalizedEmail,
            passwordHash,
            roleId: adminRole._id,
            status: "active",
            emailVerified: false,
            emailVerificationTokenHash: verificationTokenHash,
            emailVerificationExpires:
                new Date(Date.now() + 24 * 60 * 60 * 1000)
        });

        // Save the first administrator as tenant owner
        await Tenant.updateOne(
            { _id: createdTenant._id },
            {
                $set: {
                    ownerUserId: adminUser._id
                }
            }
        );

        return {
            tenant: createdTenant,
            adminUser,
            verificationToken
        };

    } catch (error) {
        // Remove incomplete master tenant record
        if (createdTenant) {
            await Tenant.deleteOne({
                _id: createdTenant._id
            });
        }

        throw error;
    }
};

module.exports = provisionTenant;
