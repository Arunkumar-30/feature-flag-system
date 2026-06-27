const { FeatureFlag, Organization } = require('../models');

// Create feature flag (Org Admin)
const createFlag = async (req, res) => {
  try {
    const { featureKey, name, description, isEnabled } = req.body;
    const organizationId = req.user.organizationId;

    if (!featureKey || !name) {
      return res.status(400).json({ message: 'featureKey and name are required' });
    }

    // Validate key format
    if (!/^[a-z0-9_]+$/.test(featureKey)) {
      return res.status(400).json({ message: 'featureKey must be lowercase letters, numbers, underscores only' });
    }

    const existing = await FeatureFlag.findOne({ where: { featureKey, organizationId } });
    if (existing) return res.status(409).json({ message: 'Feature key already exists in this organization' });

    const flag = await FeatureFlag.create({
      featureKey,
      name,
      description,
      isEnabled: isEnabled ?? false,
      organizationId,
      createdBy: req.user.id,
    });

    res.status(201).json({ message: 'Feature flag created', flag });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create flag', error: err.message });
  }
};

// List all flags for admin's org
const listFlags = async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const flags = await FeatureFlag.findAll({
      where: { organizationId },
      order: [['createdAt', 'DESC']],
    });
    res.json({ flags });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch flags', error: err.message });
  }
};

// Update feature flag (toggle or rename)
const updateFlag = async (req, res) => {
  try {
    const flag = await FeatureFlag.findOne({
      where: { id: req.params.id, organizationId: req.user.organizationId },
    });

    if (!flag) return res.status(404).json({ message: 'Flag not found' });

    const { name, description, isEnabled } = req.body;
    if (name !== undefined) flag.name = name;
    if (description !== undefined) flag.description = description;
    if (isEnabled !== undefined) flag.isEnabled = isEnabled;

    await flag.save();
    res.json({ message: 'Flag updated', flag });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update flag', error: err.message });
  }
};

// Delete feature flag
const deleteFlag = async (req, res) => {
  try {
    const flag = await FeatureFlag.findOne({
      where: { id: req.params.id, organizationId: req.user.organizationId },
    });

    if (!flag) return res.status(404).json({ message: 'Flag not found' });

    await flag.destroy();
    res.json({ message: 'Flag deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete flag', error: err.message });
  }
};

// Check feature flag (End User)
const checkFlag = async (req, res) => {
  try {
    const { featureKey } = req.body;
    const organizationId = req.user.organizationId;

    if (!featureKey) return res.status(400).json({ message: 'featureKey is required' });

    const flag = await FeatureFlag.findOne({ where: { featureKey, organizationId } });

    if (!flag) {
      return res.json({ featureKey, isEnabled: false, found: false, message: 'Feature flag not found' });
    }

    res.json({ featureKey, isEnabled: flag.isEnabled, found: true, name: flag.name });
  } catch (err) {
    res.status(500).json({ message: 'Check failed', error: err.message });
  }
};

module.exports = { createFlag, listFlags, updateFlag, deleteFlag, checkFlag };
