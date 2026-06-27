const express = require('express');
const router = express.Router();
const { superAdminLogin, orgAdminSignup, orgAdminLogin, endUserLogin } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/super-admin/login', superAdminLogin);
router.post('/org-admin/signup', orgAdminSignup);
router.post('/org-admin/login', orgAdminLogin);
router.post('/end-user/login', endUserLogin);

// Verify token / get current user
router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
