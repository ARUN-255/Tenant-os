
const express = require("express");

const {
    checkSubdomain,
    registerCompany
} = require("./onboardingController");

const router = express.Router();

// Check whether a company subdomain is available
router.get("/check-subdomain", checkSubdomain);

// Register a new company
router.post("/register", registerCompany);

module.exports = router;
