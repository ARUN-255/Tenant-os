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
        },
        passwordHash:{
            type:String,
            select:false,
            default:null
        },
        emailverified:{
            type:Boolean,
            default:false
        },
         emailVerificationTokenHash: {
            type: String,
            select: false,
            default: null
        },

        emailVerificationExpires: {
            type: Date,
            default: null
        },

        // Team assignment
        teamId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Team",
            default: null
        },

        // Multi-factor authentication
        mfaEnabled: {
            type: Boolean,
            default: false
        },

        mfaSecret: {
            type: String,
            select: false,
            default: null
        },

        mfaRecoveryCodesHash: {
            type: [String],
            select: false,
            default: []
        },

        // Invitation token
        inviteTokenHash: {
            type: String,
            select: false,
            default: null
        },

        inviteTokenExpires: {
            type: Date,
            default: null
        },

        // Password reset token
        resetPasswordTokenHash: {
            type: String,
            select: false,
            default: null
        },

        resetPasswordExpires: {
            type: Date,
            default: null
        }
    },

    {
        timestamps: true
    }
);

userSchema.index(
    { email: 1 },
    { unique: true }
);

const getUserModel = (connection) => {
    if (!connection) {
        throw new Error("Tenant database connection is required");
    }

    return connection.models.User ||
        connection.model("User", userSchema);
};

module.exports = getUserModel;
