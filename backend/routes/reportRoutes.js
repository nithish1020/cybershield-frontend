const express = require('express');
const router = express.Router();
const {
  submitReport,
  getReports,
  updateReportStatus
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, submitReport)
  .get(protect, getReports);

router.route('/:id/status')
  .put(protect, authorize('TRAINER', 'ADMIN'), updateReportStatus);

module.exports = router;
