// authRoutes.js: routes for login (POST /api/auth/dev-login). Written by Dhubail Akmed.

const express = require("express");
const { devLogin } = require("./authController");

const router = express.Router();

// testing only, no password yet
router.post("/dev-login", devLogin);

module.exports = router;