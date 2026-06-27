const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { User, Organization } = require('../models');
const { authenticate, requireRole } = require('../middleware/auth');

// Org Admin: create an end user for their org
router.post('/', authenticate, requireRole('org_admin'), async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email, password required' });
    }
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email,
      password: hashed,
      role: 'end_user',
      organizationId: req.user.organizationId,
    });
    res.status(201).json({ message: 'End user created', user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: 'Failed', error: err.message });
  }
});

// Org Admin: list end users in their org
router.get('/', authenticate, requireRole('org_admin'), async (req, res) => {
  try {
    const users = await User.findAll({
      where: { organizationId: req.user.organizationId, role: 'end_user' },
      attributes: ['id', 'name', 'email', 'isActive', 'createdAt'],
    });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Failed', error: err.message });
  }
});

module.exports = router;
