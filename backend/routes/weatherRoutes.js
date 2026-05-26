const express = require('express');
const router = express.Router();
const { getWeatherAlerts, getWeather } = require('../controllers/weatherController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/alerts/:location', protect, getWeatherAlerts);
router.get('/', protect, getWeather);

module.exports = router;
