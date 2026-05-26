const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);

// Invites
router.post('/invites', authorize('super_admin'), adminController.createExpertInvite);
router.get('/invites', authorize('super_admin'), adminController.listInvites);
router.post('/invites/redeem', adminController.redeemInvite);

// Stats
router.get('/stats', authorize('admin', 'super_admin'), adminController.getPlatformStats);

// Role management
router.post('/roles/expert/grant', authorize('super_admin'), adminController.grantExpertRoleById);
router.post('/roles/expert/revoke', authorize('super_admin'), adminController.revokeExpertRoleById);
router.get('/experts', authorize('super_admin'), adminController.listExperts);

module.exports = router;
