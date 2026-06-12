const express = require('express');
const router = express.Router();
const { register, login, getProfile, getAllUsers, updateUserRole, deleteUser } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);

// Admin / Trainer user directory controls
router.route('/users')
  .get(protect, authorize('ADMIN', 'TRAINER'), getAllUsers);

router.route('/users/:id')
  .put(protect, authorize('ADMIN'), updateUserRole)
  .delete(protect, authorize('ADMIN'), deleteUser);

module.exports = router;
