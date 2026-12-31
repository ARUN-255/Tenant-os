// featureRoutes.js: routes for feature flags (GET /api/features, PUT /api/features/:key). Written by Dhubail Akmed.

const express = require("express");
const resolveTenant = require("../middleware/resolveTenant");
const attachTenantDb = require("../middleware/attachTenantDb");
const requireAuth = require("../auth/requireAuth");
const requirePermission = require("../middleware/requirePermission");
const { listFeatures, updateFeature } = require("./featureController");

const router = express.Router();

// order on every protected route: resolveTenant, attachTenantDb, requireAuth, requirePermission
router.use(resolveTenant, attachTenantDb, requireAuth);

router.get("/", listFeatures);
router.put("/:key", requirePermission("roles:manage"), updateFeature);

module.exports = router;