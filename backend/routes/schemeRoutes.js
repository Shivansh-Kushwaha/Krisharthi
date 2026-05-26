const express = require('express');
const router = express.Router();
const { getAllSchemes, checkEligibility, createScheme, updateScheme, deleteScheme } = require('../controllers/schemeController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/', protect, getAllSchemes);
router.post('/', protect, authorize('admin', 'super_admin'), createScheme);
router.put('/:id', protect, authorize('admin', 'super_admin'), updateScheme);
router.delete('/:id', protect, authorize('admin', 'super_admin'), deleteScheme);
router.post('/check-eligibility', protect, checkEligibility);

module.exports = router;
