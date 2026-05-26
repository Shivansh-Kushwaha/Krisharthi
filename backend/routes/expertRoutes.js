const express = require('express');
const router = express.Router();
const expertController = require('../controllers/expertController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.post('/ask', protect, expertController.askExpert);
router.get('/my-queries', protect, expertController.getMyExpertQueries);
router.get('/my-pending-count', protect, expertController.countMyPending);

// Admin / Expert routes
router.get('/all', protect, authorize('admin', 'expert', 'super_admin'), expertController.listAllExpertQueries);
router.put('/:id/answer', protect, authorize('admin', 'expert', 'super_admin'), expertController.answerExpertQuery);

module.exports = router;
