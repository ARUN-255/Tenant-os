
const getUserModel = require("./User");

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

module.exports = {
    getUsers
};