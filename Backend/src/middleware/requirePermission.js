// requirePermission.js: blocks a request if the user's role does not have the needed permission. Written by Dhubail Akmed.

const { PERMISSIONS, getUserPermissions } = require("../rbac/permissionEngine");

// use after requireAuth: requirePermission("data:view")
function requirePermission(permission) {
  if (!PERMISSIONS.includes(permission)) {
    throw new Error(`Unknown permission: ${permission}`);
  }

  return async function (req, res, next) {
    try {
      if (!req.user || !req.tenantDb) {
        return res.status(403).json({ error: "Permission denied" });
      }

      // the role is read from the company's database on every request, so a role change works at once
      const permissions = await getUserPermissions(req.tenantDb, req.user.userId);
      if (!permissions.includes(permission)) {
        return res.status(403).json({ error: "Permission denied" });
      }

      req.permissions = permissions;
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = requirePermission;