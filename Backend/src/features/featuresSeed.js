// featuresSeed.js: adds the starter feature flags to each company's own database. Written by Dhubail Akmed.

require("dotenv").config();
const { connectMasterDb } = require("../config/masterDb");
const { findTenantBySubdomain } = require("../tenant/tenantService");
const { getTenantConnection } = require("../config/tenantConnections");
const { getFeatureFlagModel } = require("./FeatureFlag");

// each company gets different values (our choice)
const STARTER_FLAGS = {
  "company-a": { reports: true, dataExport: false, apiAccess: true },
  "company-b": { reports: false, dataExport: true, apiAccess: false },
};

async function seedFeatures() {
  await connectMasterDb();

  for (const [subdomain, flags] of Object.entries(STARTER_FLAGS)) {
    const found = await findTenantBySubdomain(subdomain);
    if (!found || found.status !== "active") {
      console.log(`Skipped ${subdomain}: company not found or not active`);
      continue;
    }
    const tenant = typeof found.toObject === "function" ? found.toObject() : found;
    const connection = await getTenantConnection(tenant);
    const FeatureFlag = getFeatureFlagModel(connection);

    for (const [key, enabled] of Object.entries(flags)) {
      await FeatureFlag.updateOne({ key }, { $set: { enabled } }, { upsert: true });
    }
    console.log(`Seeded ${Object.keys(flags).length} flags for ${subdomain} (db: ${connection.name})`);
  }
}

if (require.main === module) {
  seedFeatures()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Feature seed failed:", err.message);
      process.exit(1);
    });
}

module.exports = { seedFeatures };