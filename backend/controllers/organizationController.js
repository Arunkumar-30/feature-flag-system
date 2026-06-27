const { Organization, User } = require('../models');

// Create organization (Super Admin only)
const createOrganization = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Organization name is required' });

    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const existing = await Organization.findOne({ where: { name } });
    if (existing) return res.status(409).json({ message: 'Organization name already exists' });

    const org = await Organization.create({ name, slug, description });
    res.status(201).json({ message: 'Organization created', organization: org });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create organization', error: err.message });
  }
};

// List all organizations (Super Admin only)
const listOrganizations = async (req, res) => {
  try {
    const orgs = await Organization.findAll({
      include: [{ model: User, as: 'users', attributes: ['id', 'name', 'email', 'role'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json({ organizations: orgs });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch organizations', error: err.message });
  }
};

// Get single organization
const getOrganization = async (req, res) => {
  try {
    const org = await Organization.findByPk(req.params.id);
    if (!org) return res.status(404).json({ message: 'Organization not found' });
    res.json({ organization: org });
  } catch (err) {
    res.status(500).json({ message: 'Error', error: err.message });
  }
};

module.exports = { createOrganization, listOrganizations, getOrganization };
