<!-- rbac-matrix.md: table of which role has which permission in TenantOS. Written by Dhubail Akmed. -->

# RBAC Matrix

The permissions and default roles are defined in `Backend/src/rbac/permissionEngine.js` (`PERMISSIONS` and `DEFAULT_ROLES`). This table is a copy of them.

## Roles and permissions

| Permission | Admin | Manager | Viewer |
|---|---|---|---|
| data:view | Yes | Yes | Yes |
| data:edit | Yes | Yes | No |
| users:invite | Yes | Yes | No |
| billing:manage | Yes | No | No |
| roles:manage | Yes | No | No |

## What each permission allows

- `data:view`: read company data, the users list and the roles list.
- `data:edit`: change company data.
- `users:invite`: invite new users to the company.
- `billing:manage`: manage the billing settings of the company (used in Week 4).
- `roles:manage`: create and edit custom roles, assign roles to users and toggle feature flags.

## Rules
- Default roles (Admin, Manager, Viewer) cannot be edited.
- Custom roles are made by an Admin from the same five permissions.
- Nobody can give a role that has a permission they do not have.
- Nobody can change their own role.
- A request without the needed permission gets 403 with `{ "error": "Permission denied" }`.

## How the permissions are checked

- `requireAuth` proves who the user is (the token carries `userId` and `tenant`).
- `requirePermission("x")` loads the user and the role from the company's own database (`req.tenantDb`) on every request, so a role change works at once.
- Order on every protected route: `resolveTenant`, `attachTenantDb`, `requireAuth`, `requirePermission`.
- `GET /api/auth/me` returns `{ user, role, permissions }`, so the website can hide or disable actions with `can()`.

## Routes and the permission they need

| Route | Permission |
|---|---|
| GET /api/users | data:view |
| POST /api/users/invite | users:invite |
| PUT /api/users/:id/role | roles:manage |
| GET /api/roles | data:view |
| POST /api/roles, PUT /api/roles/:id | roles:manage |
| GET /api/features | any logged-in user |
| PUT /api/features/:key | roles:manage |

## Audit result

The audit script `tools/rbac-audit/rbacTest.js` checked all three roles of company-a. The results are in `docs/rbac-audit.md`. A company-a token is blocked on company-b (403) and a request without a token gets 401.