const express = require('express');
const router = express.Router();
const {
  getCourses,
  getCourseDetails,
  createCourse,
  updateCourse,
  deleteCourse
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getCourses)
  .post(protect, authorize('TRAINER', 'ADMIN'), createCourse);

router.route('/:id')
  .get(protect, getCourseDetails)
  .put(protect, authorize('TRAINER', 'ADMIN'), updateCourse)
  .delete(protect, authorize('ADMIN'), deleteCourse);

module.exports = router;
