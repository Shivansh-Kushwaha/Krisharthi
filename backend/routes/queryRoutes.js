const express = require('express');
const router = express.Router();
const { getQueries, createQuery, updateQuery } = require('../controllers/queryController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/')
    .get(protect, getQueries)
    .post(protect, createQuery);

router.route('/:id')
    .put(protect, updateQuery);

module.exports = router;
