const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Progress = require('../models/Progress');
const QuizResult = require('../models/QuizResult');
const Report = require('../models/Report');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');

// Helper to generate token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'cybershield_secret_key_1337', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'STUDENT'
    });

    if (user) {
      res.status(201).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        securityScore: user.securityScore,
        badges: user.badges,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ success: false, error: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    res.json({
      success: true,
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      securityScore: user.securityScore,
      badges: user.badges,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get user profile and dashboard stats
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Fetch user progress statistics
    const userProgress = await Progress.find({ userId: user._id }).populate('courseId');
    const quizResults = await QuizResult.find({ userId: user._id }).populate('quizId');
    const reportsCount = await Report.countDocuments({ userId: user._id });

    // Calculate completed courses
    const completedCoursesCount = userProgress.filter(p => p.isCompleted).length;
    
    // Calculate total completed lessons
    let completedLessonsCount = 0;
    userProgress.forEach(p => {
      completedLessonsCount += p.completedLessons.length;
    });

    // Calculate average quiz score
    let avgQuizScore = 0;
    if (quizResults.length > 0) {
      const sum = quizResults.reduce((acc, curr) => acc + curr.score, 0);
      avgQuizScore = Math.round(sum / quizResults.length);
    }

    // Risk level estimation
    let riskLevel = 'Low';
    if (user.securityScore < 50) {
      riskLevel = 'High';
    } else if (user.securityScore < 85) {
      riskLevel = 'Medium';
    }

    // Generate mock activity/performance chart data based on securityScore, completed lessons, quizzes
    const activityLog = [
      { name: 'Initial', score: 100 },
      { name: 'Lesson Progress', score: Math.min(100, 100 - (10 - completedLessonsCount)*2) },
      { name: 'Quiz attempts', score: quizResults.length > 0 ? avgQuizScore : 95 },
      { name: 'Current Standing', score: user.securityScore }
    ];

    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        securityScore: user.securityScore,
        badges: user.badges
      },
      stats: {
        completedCourses: completedCoursesCount,
        completedLessons: completedLessonsCount,
        quizzesTaken: quizResults.length,
        quizzesPassed: quizResults.filter(q => q.passed).length,
        reportsFiled: reportsCount,
        averageQuizScore: avgQuizScore,
        riskLevel,
        activityLog
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all users (Admin/Trainer)
// @route   GET /api/auth/users
// @access  Private
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('name');
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update user details/role
// @route   PUT /api/auth/users/:id
// @access  Private (Admin)
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    if (role) user.role = role;
    await user.save();
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete user session
// @route   DELETE /api/auth/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    await user.deleteOne();
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

