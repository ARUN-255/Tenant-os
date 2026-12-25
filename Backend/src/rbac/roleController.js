
const mongoose = require("mongoose");
const getRoleModel = require("./Role");

const {
    PERMISSIONS
} = require("./permissionEngine");

const getRoles = async (req, res) => {
    try {
        const Role = getRoleModel(req.tenantDb);
        const roles = await Role.find().sort({ name: 1 });

        return res.status(200).json(roles);
    } catch (error) {
        return res.status(500).json({
            error: "Unable to fetch roles"
        });
    }
};

const createRole = async (req, res) => {
    try {
        const { name, permissions } = req.body;

        if (!name?.trim() || !Array.isArray(permissions)) {
            return res.status(400).json({
                error: "Role name and permissions are required"
            });
        }

        const validPermissions = Object.values(PERMISSIONS);

        if (permissions.some(p => !validPermissions.includes(p))) {
            return res.status(400).json({
                error: "Invalid permission"
            });
        }

        const Role = getRoleModel(req.tenantDb);

        const existing = await Role.findOne({
            name: name.trim()
        });

        if (existing) {
            return res.status(409).json({
                error: "Role already exists"
            });
        }

        const role = await Role.create({
            name: name.trim(),
            permissions,
            isSystem: false
        });

        return res.status(201).json(role);
    } catch (error) {
        return res.status(500).json({
            error: "Unable to create role"
        });
    }
};

const updateRole = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                error: "Invalid role ID"
            });
        }

        const { name, permissions } = req.body;
        const Role = getRoleModel(req.tenantDb);

        const role = await Role.findById(req.params.id);

        if (!role) {
            return res.status(404).json({
                error: "Role not found"
            });
        }

        if (role.isSystem) {
            return res.status(400).json({
                error: "Default roles cannot be edited"
            });
        }

        if (permissions !== undefined) {
            const validPermissions = Object.values(PERMISSIONS);

            if (
                !Array.isArray(permissions) ||
                permissions.some(p => !validPermissions.includes(p))
            ) {
                return res.status(400).json({
                    error: "Invalid permissions"
                });
            }

            role.permissions = permissions;
        }

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    error: "Role name cannot be empty"
                });
            }
            role.name = name.trim();
        }

        await role.save();

        return res.status(200).json(role);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                error: "Role name already exists"
            });
        }

        return res.status(500).json({
            error: "Unable to update role"
        });
    }
};

module.exports = {
    getRoles,
    createRole,
    updateRole
};