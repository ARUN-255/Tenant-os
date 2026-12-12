
// Defines the tenant schema for the Master Database. Author: Sonika

const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema({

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

    color: {
        type: String,
        default: "#2458C7"
    },

    logoUrl: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    }

}, {
    timestamps: true
});

tenantSchema.index(
    { subdomain: 1 },
    { unique: true }
);

const getTenantModel = (connection) => {
    return connection.models.Tenant ||
        connection.model("Tenant", tenantSchema);
};

module.exports = getTenantModel;
