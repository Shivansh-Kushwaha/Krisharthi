const express = require('express');
const router = express.Router();
const { getAlertPreferences, updateAlertPreferences } = require('../controllers/alertController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/')
    .get(protect, getAlertPreferences)
    .put(protect, updateAlertPreferences);

module.exports = router;
