const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getActivityStats } = require('../controllers/profileController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/')
    .get(protect, getProfile)
    .put(protect, updateProfile);

router.route('/me')
    .get(protect, getProfile)
    .put(protect, updateProfile);

router.get('/activity', protect, getActivityStats);

module.exports = router;
