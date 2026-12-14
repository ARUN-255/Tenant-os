// tenantRoutes.js: Defines tenant API routes. Written by Arun.
const express = require('express');
const {getTenantConfig} = require('./tenantController');

const router = express.Router();

router.get('/config', getTenantConfig);

module.exports = router;