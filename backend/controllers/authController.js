const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Organization } = require('../models');

const generateToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// Super Admin Login (static credentials)
const superAdminLogin = async (req, res) => {
  const { email, password } = req.body;

  if (
    email !== process.env.SUPER_ADMIN_EMAIL ||
    password !== process.env.SUPER_ADMIN_PASSWORD
  ) {
    return res.status(401).json({ message: 'Invalid super admin credentials' });
  }

  const token = generateToken({ email, role: 'super_admin' });
  res.json({
    token,
    user: { email, role: 'super_admin', name: 'Super Admin' },
  });
};

// Org Admin Signup
const orgAdminSignup = async (req, res) => {
  try {
    const { name, email, password, organizationId } = req.body;

    if (!name || !email || !password || !organizationId) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const org = await Organization.findByPk(organizationId);
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'org_admin',
      organizationId,
    });

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, organizationId },
    });
  } catch (err) {
    res.status(500).json({ message: 'Signup failed', error: err.message });
  }
};

// Org Admin Login
const orgAdminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email, role: 'org_admin' } });

    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    res.json({
      token,
      user: {
        id: user.id, name: user.name, email: user.email,
        role: user.role, organizationId: user.organizationId,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

// End User Login (simple - same table)
const endUserLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email, role: 'end_user' } });

    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    res.json({
      token,
      user: {
        id: user.id, name: user.name, email: user.email,
        role: user.role, organizationId: user.organizationId,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

module.exports = { superAdminLogin, orgAdminSignup, orgAdminLogin, endUserLogin };
