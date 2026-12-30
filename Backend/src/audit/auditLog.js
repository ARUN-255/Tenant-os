
const mongoose = require("mongoose");

// Audit log schema
const auditLogSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        action: {
            type: String,
            required: true,
            trim: true
        },

        target: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        tenant: {
            type: String,
            default: null
        },

        ipAddress: {
            type: String,
            default: null
        },

        userAgent: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Retrieve AuditLog model from the tenant database
const getAuditLogModel = (connection) => {
    if (!connection) {
        throw new Error("Tenant database connection is required");
    }

    return connection.models.AuditLog ||
        connection.model("AuditLog", auditLogSchema);
};

// Webhook integration will be configured by the application
let webhookEmitter = null;

const setWebhookEmitter = (emitter) => {
    if (typeof emitter !== "function") {
        throw new Error("Webhook emitter must be a function");
    }

    webhookEmitter = emitter;
};

// Record an activity performed inside a tenant
const audit = async (req, action, target) => {
    if (!req || !req.tenantDb) {
        throw new Error("Tenant database connection is missing");
    }

    const AuditLog = getAuditLogModel(req.tenantDb);

    const userId =
        req.user?.userId ||
        req.user?._id ||
        req.auth?.userId ||
        null;

    const auditEntry = await AuditLog.create({
        userId,
        action,
        target: target || null,

        tenant: req.tenant?.subdomain || null,

        ipAddress:
            req.ip ||
            req.headers["x-forwarded-for"] ||
            null,

        userAgent: req.headers["user-agent"] || null
    });

    // Send webhook after successfully recording the activity
    if (webhookEmitter) {
        try {
            await webhookEmitter(req, action, auditEntry);
        } catch (error) {
            console.error("Audit webhook failed:", error.message);
        }
    }

    return auditEntry;
};

module.exports = {
    audit,
    getAuditLogModel,
    setWebhookEmitter
};
