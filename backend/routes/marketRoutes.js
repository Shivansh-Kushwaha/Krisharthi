const express = require('express');
const router = express.Router();
const { getPrices, getStates, getPredictions, getHistorical } = require('../controllers/marketController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/prices', protect, getPrices);
router.get('/states', protect, getStates);
router.get('/predictions', protect, getPredictions);
router.get('/historical', protect, getHistorical);

module.exports = router;
