
// Defines the tenant schema for the Master Database. Author: Sonika


// Defines the tenant schema for the Master Database.
// Author: Sonika

const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        subdomain: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        connectionString: {
            type: String,
            required: true,
            select: false
        },

        // Company account status
        status: {
            type: String,
            enum: [
                "active",
                "inactive",
                "suspended",
                "pending_deletion"
            ],
            default: "active"
        },

        // Subscription plan
        plan: {
            type: String,
            default: "free",
            lowercase: true,
            trim: true
        },

        // Company owner (User ID from tenant database)
        ownerUserId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        // Company branding
        branding: {
            primaryColor: {
                type: String,
                default: "#2458C7"
            },

            logoUrl: {
                type: String,
                default: ""
            }
        },

        // Workspace preferences
        settings: {
            type: mongoose.Schema.Types.Mixed,
            default: () => ({
                timezone: "Asia/Kolkata",
                currency: "INR",
                dateFormat: "DD/MM/YYYY",
                passwordPolicy: {},
                requireMFA: false
            })
        },

        // Stripe customer reference
        stripeCustomerId: {
            type: String,
            default: null
        },

        // Legacy fields retained for existing frontend/theme code
        color: {
            type: String,
            default: "#2458C7"
        },

        logoUrl: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

// Retrieve Tenant model from the master database connection
const getTenantModel = (connection) => {
    if (!connection) {
        throw new Error("Master database connection is required");
    }

    return connection.models.Tenant ||
        connection.model("Tenant", tenantSchema);
};

module.exports = getTenantModel;
