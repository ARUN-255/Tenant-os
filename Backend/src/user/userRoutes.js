
const express = require("express");

const {
    getUsers,
    inviteUser,
    assignRole
} = require("./userController");

const resolveTenant = require("../middleware/resolveTenant");
const attachTenantDb = require("../middleware/attachTenantDb");
const requireAuth = require("../auth/requireAuth");
const requirePermission = require("../middleware/requirePermission");

const router = express.Router();

// Get all users
router.get(
    "/",
    resolveTenant,
    attachTenantDb,
    requireAuth,
    requirePermission("data:view"),
    getUsers
);

// Invite a new user
router.post(
    "/invite",
    resolveTenant,
    attachTenantDb,
    requireAuth,
    requirePermission("users:invite"),
    inviteUser
);

// Assign a role to a user
router.put(
    "/:id/role",
    resolveTenant,
    attachTenantDb,
    requireAuth,
    requirePermission("roles:manage"),
    assignRole
);

module.exports = router;
