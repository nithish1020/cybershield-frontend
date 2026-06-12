const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const User = require('../models/User');

// @desc    Get quiz for a specific course
// @route   GET /api/quizzes/course/:courseId
// @access  Private
exports.getQuizForCourse = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ courseId: req.params.courseId });

    if (!quiz) {
      return res.status(404).json({ success: false, error: 'Quiz not found for this course' });
    }

    // Return quiz questions but omit the correctAnswerIndex from the array to prevent front-end inspect cheating
    const sanitisedQuestions = quiz.questions.map(q => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options
    }));

    res.json({
      success: true,
      data: {
        _id: quiz._id,
        courseId: quiz.courseId,
        title: quiz.title,
        timeLimit: quiz.timeLimit,
        questions: sanitisedQuestions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Submit quiz answers and calculate results
// @route   POST /api/quizzes/:id/submit
// @access  Private
exports.submitQuiz = async (req, res) => {
  try {
    const quizId = req.params.id;
    const { answers } = req.body; // Array of selected option indices

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, error: 'Quiz not found' });
    }

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ success: false, error: 'Please submit answers as an array' });
    }

    const totalQuestions = quiz.questions.length;
    let correctCount = 0;
    const breakdown = [];

    quiz.questions.forEach((q, idx) => {
      const userAnswer = answers[idx];
      const isCorrect = userAnswer === q.correctAnswerIndex;
      
      if (isCorrect) {
        correctCount++;
      }

      breakdown.push({
        questionIndex: idx,
        questionText: q.questionText,
        userAnswer: userAnswer !== undefined ? userAnswer : -1,
        correctAnswer: q.correctAnswerIndex,
        isCorrect
      });
    });

    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
    const passed = scorePercentage >= 70; // 70% passing threshold

    // Save or update QuizResult
    let quizResult = await QuizResult.findOne({ userId: req.user._id, quizId });

    if (!quizResult) {
      quizResult = new QuizResult({
        userId: req.user._id,
        quizId,
        score: scorePercentage,
        passed,
        attempts: 1
      });
    } else {
      quizResult.attempts += 1;
      // Record the highest score achieved
      if (scorePercentage > quizResult.score) {
        quizResult.score = scorePercentage;
        quizResult.passed = passed;
      }
      quizResult.completedAt = Date.now();
    }

    await quizResult.save();

    // Adjust user's overall security score
    const user = await User.findById(req.user._id);
    const oldScore = user.securityScore || 100;
    
    if (passed) {
      // Award +10 points for passing, capped at 100
      user.securityScore = Math.min(100, oldScore + 10);
    } else {
      // Penalty of -5 points for failing, floor at 10 (don't demote to 0 just for quiz retry)
      user.securityScore = Math.max(10, oldScore - 5);
    }
    
    await user.save();

    res.json({
      success: true,
      data: {
        score: scorePercentage,
        correctCount,
        totalQuestions,
        passed,
        attempts: quizResult.attempts,
        newSecurityScore: user.securityScore,
        breakdown
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ================= ADMIN / TRAINER ENDPOINTS =================

// @desc    Add questions or create quiz
// @route   POST /api/quizzes
// @access  Private (Trainer/Admin)
exports.createQuiz = async (req, res) => {
  try {
    const { courseId, title, timeLimit, questions } = req.body;

    // Check if quiz already exists for course
    let quiz = await Quiz.findOne({ courseId });

    if (quiz) {
      return res.status(400).json({ success: false, error: 'A quiz already exists for this course' });
    }

    quiz = await Quiz.create({
      courseId,
      title,
      timeLimit: timeLimit || 300,
      questions
    });

    res.status(201).json({ success: true, data: quiz });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update quiz questions
// @route   PUT /api/quizzes/:id
// @access  Private (Trainer/Admin)
exports.updateQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!quiz) {
      return res.status(404).json({ success: false, error: 'Quiz not found' });
    }

    res.json({ success: true, data: quiz });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
