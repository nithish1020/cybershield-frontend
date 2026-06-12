const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true
  },
  options: {
    type: [String],
    required: true,
    validate: [arr => arr.length >= 2, 'Must have at least 2 options']
  },
  correctAnswerIndex: {
    type: Number,
    required: true
  }
});

const QuizSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    unique: true // Ensure one quiz per course
  },
  title: {
    type: String,
    required: [true, 'Please add a quiz title']
  },
  timeLimit: {
    type: Number,
    default: 300 // default 5 minutes
  },
  questions: {
    type: [QuestionSchema],
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Quiz', QuizSchema);
