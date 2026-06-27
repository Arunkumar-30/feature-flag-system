const express = require('express');
const router = express.Router();
const { createOrganization, listOrganizations, getOrganization } = require('../controllers/organizationController');
const { authenticate, requireRole } = require('../middleware/auth');

// Public route - for admin signup dropdown (no auth needed)
router.get('/public', async (req, res) => {
  try {
    const { Organization } = require('../models');
    const orgs = await Organization.findAll({
      where: { isActive: true },
      attributes: ['id', 'name', 'slug'],
      order: [['name', 'ASC']],
    });
    res.json({ organizations: orgs });
  } catch (err) {
    res.status(500).json({ message: 'Error', error: err.message });
  }
});

// Protected routes (Super Admin only)
router.use(authenticate);
router.post('/', requireRole('super_admin'), createOrganization);
router.get('/', requireRole('super_admin'), listOrganizations);
router.get('/:id', requireRole('super_admin'), getOrganization);

module.exports = router;
