// permissionEngine.js: the five permissions and the three default roles. Written by Dhubail Akmed.

// all permissions that exist in TenantOS
const PERMISSIONS = Object.freeze([
  "data:view",
  "data:edit",
  "users:invite",
  "billing:manage",
  "roles:manage",
]);

// default roles created in every company (they cannot be edited)
const DEFAULT_ROLES = Object.freeze([
  {
    name: "Admin",
    permissions: ["data:view", "data:edit", "users:invite", "billing:manage", "roles:manage"],
    isSystem: true,
  },
  {
    name: "Manager",
    permissions: ["data:view", "data:edit", "users:invite"],
    isSystem: true,
  },
  {
    name: "Viewer",
    permissions: ["data:view"],
    isSystem: true,
  },
]);

// loads the user and the role from the company's own database and returns the permission list
async function getUserPermissions(db, userId) {
  // required here (not at the top) so that Sonika's files can import this file without a circular import
  const userModule = require("../user/User");
  const roleModule = require("./Role");
  const getUserModel = userModule.getUserModel || userModule;
  const getRoleModel = roleModule.getRoleModel || roleModule;

  const user = await getUserModel(db).findById(userId);
  if (!user || !user.roleId) return [];

  const role = await getRoleModel(db).findById(user.roleId);
  if (!role) return [];

  // only keep permissions that really exist
  return role.permissions.filter((p) => PERMISSIONS.includes(p));
}
module.exports = { PERMISSIONS, DEFAULT_ROLES, getUserPermissions };