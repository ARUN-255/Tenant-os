// Defines the user schema .Written By sonika

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        roleId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Role",
          required: true
        },

        status: {
         type: String,
         enum: ["active", "invited"],
         default: "active"
        }
    },
    {
        timestamps: true
    }
);

const getUserModel = (connection) => {
    if (!connection) {
        throw new Error("Tenant database connection is required");
    }

    return connection.models.User ||
        connection.model("User", userSchema);
};

module.exports = getUserModel;
