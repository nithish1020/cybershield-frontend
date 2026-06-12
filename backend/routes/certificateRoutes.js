const express = require('express');
const router = express.Router();
const { getCertificates, getCertificateById } = require('../controllers/certificateController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getCertificates);
router.get('/:id', protect, getCertificateById);

module.exports = router;
