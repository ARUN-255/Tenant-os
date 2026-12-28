
 // userController.js: Handles tenant-specific user listing,
 // invitations, and role assignments with RBAC checks.
 // Written by Sonika.

const mongoose = require("mongoose");
const getUserModel = require("./User");
const getRoleModel = require("../rbac/Role");

// GET /api/users
const getUsers = async (req, res) => {
    try {
        if (!req.tenantDb) {
            return res.status(500).json({
                message: "Tenant database connection is missing"
            });
        }

        const User = getUserModel(req.tenantDb);
        const Role = getRoleModel(req.tenantDb);

        const users = await User.find()
            .select("name email roleId status");

        // Fetch role names from the same tenant database.
        const roleIds = users.map(user => user.roleId);

        const roles = await Role.find({
            _id: { $in: roleIds }
        }).select("name");

        const roleMap = new Map(
            roles.map(role => [
                String(role._id),
                role.name
            ])
        );

        const formattedUsers = users.map(user => ({
            id: String(user._id),
            name: user.name,
            email: user.email,
            role: roleMap.get(String(user.roleId)) || "Unknown",
            status: user.status
        }));

        return res.status(200).json(formattedUsers);

    } catch (error) {
        console.error("Error fetching tenant users:", error.message);

        return res.status(500).json({
            message: "Unable to fetch users"
        });
    }
};

// POST /api/users/invite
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

        console.error("User invitation error:", error.message);

        return res.status(500).json({
            error: "Unable to invite user"
        });
    }
};

// PUT /api/users/:id/role
const assignRole = async (req, res) => {
    try {
        const { roleId } = req.body;
        const { id } = req.params;

        if (
            !mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(roleId)
        ) {
            return res.status(400).json({
                error: "Invalid user or role ID"
            });
        }

        // Prevent users from changing their own roles.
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

        // Prevent assigning roles with greater permissions.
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
        console.error("Role assignment error:", error.message);

        return res.status(500).json({
            error: "Unable to assign role"
        });
    }
};

module.exports = {
    getUsers,
    inviteUser,
    assignRole
};
