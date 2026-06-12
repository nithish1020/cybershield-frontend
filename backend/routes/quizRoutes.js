const express = require('express');
const router = express.Router();
const {
  getQuizForCourse,
  submitQuiz,
  createQuiz,
  updateQuiz
} = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('TRAINER', 'ADMIN'), createQuiz);

router.route('/:id')
  .put(protect, authorize('TRAINER', 'ADMIN'), updateQuiz);

router.route('/course/:courseId')
  .get(protect, getQuizForCourse);

router.route('/:id/submit')
  .post(protect, submitQuiz);

module.exports = router;
