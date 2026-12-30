// FeatureFlag.js: feature flag model, bound to one company's own database connection. Written by Dhubail Akmed.

const { Schema } = require("mongoose");

const featureFlagSchema = new Schema({
  key: { type: String, required: true, unique: true, trim: true },
  enabled: { type: Boolean, default: false },
});

// always pass the company's connection (req.tenantDb), never the global mongoose
function getFeatureFlagModel(connection) {
  return connection.models.FeatureFlag || connection.model("FeatureFlag", featureFlagSchema);
}

module.exports = { getFeatureFlagModel };