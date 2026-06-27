const express = require('express');
const router = express.Router();
const { createFlag, listFlags, updateFlag, deleteFlag, checkFlag } = require('../controllers/featureFlagController');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);

// Org Admin routes
router.post('/', requireRole('org_admin'), createFlag);
router.get('/', requireRole('org_admin'), listFlags);
router.put('/:id', requireRole('org_admin'), updateFlag);
router.delete('/:id', requireRole('org_admin'), deleteFlag);

// End User route - check a feature key
router.post('/check', requireRole('end_user'), checkFlag);

module.exports = router;
