// userController.js: Handles tenant-specific user listing, user invitations, and role assignments with RBAC permission checks. Written by Sonika.
const mongoose = require("mongoose");
const getUserModel = require("./User");
const getRoleModel = require("../rbac/Role");

const getUsers = async (req, res) => {
    try {
        if (!req.tenantDb) {
            return res.status(500).json({
                message: "Tenant database connection is missing"
            });
        }

        const User = getUserModel(req.tenantDb);

        const users = await User.find()
            .select("name email");

        // The API contract requires a raw array.
        return res.status(200).json(users);

    } catch (error) {
        console.error("Error fetching tenant users:", error.message);

        return res.status(500).json({
            message: "Unable to fetch users"
        });
    }
};

const inviteUser = async (req, res) => {
    try {
        const { name, email, roleId } = req.body;

        if (!name?.trim() || !email?.trim() || !roleId) {
            return res.status(400).json({
                error: "Name, email and role are required"
            });
        }

        if (!mongoose.isValidObjectId(roleId)) {
            return res.status(400).json({
                error: "Invalid role ID"
            });
        }

        const User = getUserModel(req.tenantDb);
        const Role = getRoleModel(req.tenantDb);

        const normalizedEmail = email.trim().toLowerCase();

        const existing = await User.findOne({
            email: normalizedEmail
        });

        if (existing) {
            return res.status(409).json({
                error: "User already exists"
            });
        }

        const role = await Role.findById(roleId);

        if (!role) {
            return res.status(404).json({
                error: "Role not found"
            });
        }

        // Prevent assigning permissions the inviter does not possess.
        const inviterPermissions = new Set(req.permissions || []);

        if (!role.permissions.every(p => inviterPermissions.has(p))) {
            return res.status(403).json({
                error: "You cannot assign a role with greater permissions"
            });
        }

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            roleId: role._id,
            status: "invited"
        });

        return res.status(201).json(user);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                error: "User already exists"
            });
        }

        return res.status(500).json({
            error: "Unable to invite user"
        });
    }
};

const assignRole = async (req, res) => {
    try {
        const { roleId } = req.body;
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(roleId)) {
            return res.status(400).json({
                error: "Invalid user or role ID"
            });
        }

        if (String(req.user.userId) === String(id)) {
            return res.status(403).json({
                error: "You cannot change your own role"
            });
        }

        const User = getUserModel(req.tenantDb);
        const Role = getRoleModel(req.tenantDb);

        const [user, role] = await Promise.all([
            User.findById(id),
            Role.findById(roleId)
        ]);

        if (!user || !role) {
            return res.status(404).json({
                error: "User or role not found"
            });
        }

        const inviterPermissions = new Set(req.permissions || []);

        if (!role.permissions.every(p => inviterPermissions.has(p))) {
            return res.status(403).json({
                error: "You cannot assign a role with greater permissions"
            });
        }

        user.roleId = role._id;
        await user.save();

        return res.status(200).json({
            message: "Role assigned successfully",
            user
        });
    } catch (error) {
        return res.status(500).json({
            error: "Unable to assign role"
        });
    }
};

module.exports = {
    getUsers,inviteUser, assignRole
};