const express = require('express');
const router = express.Router();
const {
  getLessonDetails,
  completeLesson,
  createLesson
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('TRAINER', 'ADMIN'), createLesson);

router.route('/:id')
  .get(protect, getLessonDetails);

router.route('/:id/complete')
  .post(protect, completeLesson);

module.exports = router;
