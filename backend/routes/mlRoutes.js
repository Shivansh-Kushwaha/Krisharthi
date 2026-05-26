const express = require('express');
const router = express.Router();
const multer = require('multer');
const { diagnoseCrop, recommendCrop, askAdvisor } = require('../controllers/mlController');
const { protect } = require('../middlewares/authMiddleware');

// Use memory storage for multer since we just want to proxy the buffer to Python
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/diagnose', protect, upload.single('image'), diagnoseCrop);
router.post('/recommend-crop', protect, recommendCrop);
router.post('/advisor', protect, askAdvisor);

module.exports = router;
