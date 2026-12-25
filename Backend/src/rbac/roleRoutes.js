
const express = require("express");

const {
    getRoles,
    createRole,
    updateRole
} = require("./roleController");

const resolveTenant = require("../middleware/resolveTenant");
const attachTenantDb = require("../middleware/attachTenantDb");
const requireAuth = require("../auth/requireAuth");
const requirePermission = require("../middleware/requirePermission");

const router = express.Router();

router.get(
    "/",
    resolveTenant,
    attachTenantDb,
    requireAuth,
    requirePermission("data:view"),
    getRoles
);

router.post(
    "/",
    resolveTenant,
    attachTenantDb,
    requireAuth,
    requirePermission("roles:manage"),
    createRole
);

router.put(
    "/:id",
    resolveTenant,
    attachTenantDb,
    requireAuth,
    requirePermission("roles:manage"),
    updateRole
);

module.exports = router;