// authController.js: dev login that gives a test token for a user of the current company. Written by Dhubail Akmed.

const getUserModel = require("../user/User");
const { signToken } = require("./token");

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

module.exports = { devLogin };