// authRoutes.js: routes for login and the current user (POST /api/auth/dev-login, GET /api/auth/me). Written by Dhubail Akmed.

const express = require("express");
const { devLogin, me } = require("./authController");
const requireAuth = require("./requireAuth");

const router = express.Router();

// testing only, no password yet
router.post("/dev-login", devLogin);

// needs a valid token: returns { user, role, permissions }
router.get("/me", requireAuth, me);

module.exports = router;