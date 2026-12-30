// featureController.js: lists and toggles the feature flags of the current company. Written by Dhubail Akmed.

const { getFeatureFlagModel } = require("./FeatureFlag");

// GET /api/features: any logged-in user, returns [{ key, enabled }]
async function listFeatures(req, res, next) {
  try {
    const FeatureFlag = getFeatureFlagModel(req.tenantDb);
    const flags = await FeatureFlag.find().sort({ key: 1 });
    res.json(flags.map((f) => ({ key: f.key, enabled: f.enabled })));
  } catch (err) {
    next(err);
  }
}

// PUT /api/features/:key with { enabled: true or false }: needs roles:manage
async function updateFeature(req, res, next) {
  try {
    const { enabled } = req.body || {};
    if (typeof enabled !== "boolean") {
      return res.status(400).json({ error: "enabled must be true or false" });
    }

    const FeatureFlag = getFeatureFlagModel(req.tenantDb);
    // only existing flags can be changed, new flags are not created here
    const flag = await FeatureFlag.findOneAndUpdate(
      { key: req.params.key },
      { $set: { enabled } },
      { new: true }
    );
    if (!flag) {
      return res.status(404).json({ error: "Feature flag not found" });
    }
    res.json({ key: flag.key, enabled: flag.enabled });
  } catch (err) {
    next(err);
  }
}

module.exports = { listFeatures, updateFeature };