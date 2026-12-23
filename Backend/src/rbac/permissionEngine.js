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

module.exports = { PERMISSIONS, DEFAULT_ROLES };