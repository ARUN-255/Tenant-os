// authController.js: dev login that gives a test token for a user of the current company. Written by Dhubail Akmed.

const getUserModel = require("../user/User");
const { signToken } = require("./token");
const roleModule = require("../rbac/Role");
const getRoleModel = roleModule.getRoleModel || roleModule;
const { getUserPermissions } = require("../rbac/permissionEngine");

// TESTING ONLY: there is no password yet, an email is enough to get a token.
async function devLogin(req, res, next) {
  try {
    const email = String((req.body && req.body.email) || "").trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    // the user is searched only in this company's own database
    const User = getUserModel(req.tenantDb);
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const token = signToken({
      userId: user._id.toString(),
      tenant: req.tenant.subdomain,
    });
    res.json({ token });
  } catch (err) {
    next(err);
  }
}
// GET /api/auth/me: tells the website who is logged in and what they may do
async function me(req, res, next) {
  try {
    const User = getUserModel(req.tenantDb);
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const Role = getRoleModel(req.tenantDb);
    const role = user.roleId ? await Role.findById(user.roleId) : null;
    const permissions = await getUserPermissions(req.tenantDb, user._id);

    res.json({
      user: { id: user._id.toString(), name: user.name, email: user.email, status: user.status },
      role: role ? { id: role._id.toString(), name: role.name, isSystem: role.isSystem } : null,
      permissions,
    });
  } catch (err) {
    next(err);
  }
}
module.exports = { devLogin, me };