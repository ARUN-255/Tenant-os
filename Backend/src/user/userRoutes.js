
const express = require("express");

const {
    getUsers
} = require("./userController");

const resolveTenant = require("../middleware/resolveTenant");
const attachTenantDb = require("../middleware/attachTenantDb");
const requireAuth = require("../auth/requireAuth");

const router = express.Router();

router.get(
    "/",
    resolveTenant,
    attachTenantDb,
    requireAuth,
    getUsers
);
router.post("/invite",resolveTenant, attachTenantDb, requireAuth,requirePermission("user:invite"), inviteUser);
router.put("/:id/role",resolveTenant, attachTenantDb, requireAuth,requirePermission("role:manage"), assignRole);
module.exports = router;