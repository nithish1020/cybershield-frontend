const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Progress = require('../models/Progress');
const Certificate = require('../models/Certificate');
const User = require('../models/User');

// @desc    Get all courses with student progress populated
// @route   GET /api/courses
// @access  Private
exports.getCourses = async (req, res) => {
  try {
    const courses = await Course.find();
    
    // Fetch user progress for all courses
    const progressList = await Progress.find({ userId: req.user._id });
    
    // Map progress to course objects
    const coursesWithProgress = courses.map(course => {
      const progress = progressList.find(p => p.courseId.toString() === course._id.toString());
      return {
        ...course.toObject(),
        progress: progress ? {
          completedLessons: progress.completedLessons,
          progressPercentage: progress.progressPercentage,
          isCompleted: progress.isCompleted
        } : {
          completedLessons: [],
          progressPercentage: 0,
          isCompleted: false
        }
      };
    });

    res.json({ success: true, count: coursesWithProgress.length, data: coursesWithProgress });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single course details (with lessons list)
// @route   GET /api/courses/:id
// @access  Private
exports.getCourseDetails = async (req, res) => {
  try {
    const course = await Course.findById(req.id || req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    const lessons = await Lesson.find({ courseId: course._id }).sort('order');
    const progress = await Progress.findOne({ userId: req.user._id, courseId: course._id });

    res.json({
      success: true,
      data: {
        ...course.toObject(),
        lessons,
        progress: progress ? {
          completedLessons: progress.completedLessons,
          progressPercentage: progress.progressPercentage,
          isCompleted: progress.isCompleted
        } : {
          completedLessons: [],
          progressPercentage: 0,
          isCompleted: false
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single lesson details
// @route   GET /api/lessons/:id
// @access  Private
exports.getLessonDetails = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      return res.status(404).json({ success: false, error: 'Lesson not found' });
    }

    res.json({ success: true, data: lesson });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Mark a lesson as completed
// @route   POST /api/lessons/:id/complete
// @access  Private
exports.completeLesson = async (req, res) => {
  try {
    const lessonId = req.params.id;
    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(404).json({ success: false, error: 'Lesson not found' });
    }

    const courseId = lesson.courseId;
    const totalLessons = await Lesson.countDocuments({ courseId });

    // Find or create progress document
    let progress = await Progress.findOne({ userId: req.user._id, courseId });

    if (!progress) {
      progress = new Progress({
        userId: req.user._id,
        courseId,
        completedLessons: [lessonId]
      });
    } else {
      // Add lesson to completed list if it doesn't already exist
      if (!progress.completedLessons.includes(lessonId)) {
        progress.completedLessons.push(lessonId);
      }
    }

    // Calculate details
    progress.progressPercentage = Math.round((progress.completedLessons.length / totalLessons) * 100);
    
    let isNewlyCompleted = false;
    if (progress.progressPercentage === 100 && !progress.isCompleted) {
      progress.isCompleted = true;
      isNewlyCompleted = true;
    }
    
    progress.updatedAt = Date.now();
    await progress.save();

    let certInfo = null;
    let badgeEarned = null;

    // Handle course completions: Award score, badges, and certificates
    if (isNewlyCompleted) {
      const course = await Course.findById(courseId);
      const user = await User.findById(req.user._id);

      // Award Score: +15 security score points (max 100)
      const currentScore = user.securityScore || 100;
      user.securityScore = Math.min(100, currentScore + 15);

      // Award Badges based on course properties
      const badges = [...user.badges];
      
      if (course.level === 'Beginner' && !badges.includes('Cyber Beginner')) {
        badgeEarned = 'Cyber Beginner';
        badges.push(badgeEarned);
      } else if (course.title.toLowerCase().includes('phishing') && !badges.includes('Phishing Defender')) {
        badgeEarned = 'Phishing Defender';
        badges.push(badgeEarned);
      } else if (course.level === 'Advanced' && !badges.includes('Security Expert')) {
        badgeEarned = 'Security Expert';
        badges.push(badgeEarned);
      }

      user.badges = badges;
      await user.save();

      // Issue Certificate
      const certId = `CS-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
      
      const newCert = await Certificate.create({
        userId: req.user._id,
        courseId,
        userName: user.name,
        courseName: course.title,
        certificateId: certId,
        completionDate: Date.now()
      });

      certInfo = newCert;
    }

    res.json({
      success: true,
      data: {
        progressPercentage: progress.progressPercentage,
        isCompleted: progress.isCompleted,
        newlyCompleted: isNewlyCompleted,
        certificate: certInfo,
        badgeEarned
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ================= ADMIN / TRAINER ENDPOINTS =================

// @desc    Add course
// @route   POST /api/courses
// @access  Private (Trainer/Admin)
exports.createCourse = async (req, res) => {
  try {
    const { title, description, level, category } = req.body;

    const course = await Course.create({
      title,
      description,
      level,
      category
    });

    res.status(201).json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (Trainer/Admin)
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!course) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    res.json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (Admin)
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    // Delete associated lessons
    await Lesson.deleteMany({ courseId: course._id });

    // Delete course
    await course.deleteOne();

    res.json({ success: true, message: 'Course and related lessons deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create new lesson for a course
// @route   POST /api/lessons
// @access  Private (Trainer/Admin)
exports.createLesson = async (req, res) => {
  try {
    const { courseId, title, description, content, examples, tips, order } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, error: 'Target course not found' });
    }

    const lesson = await Lesson.create({
      courseId,
      title,
      description,
      content,
      examples: examples || [],
      tips: tips || [],
      order: order || 1
    });

    res.status(201).json({ success: true, data: lesson });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
