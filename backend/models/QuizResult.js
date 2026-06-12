const mongoose = require('mongoose');

const QuizResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  attempts: {
    type: Number,
    default: 1
  },
  passed: {
    type: Boolean,
    required: true
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure a compound unique index so a user only has one active record per quiz, but with incremented attempts
QuizResultSchema.index({ userId: 1, quizId: 1 }, { unique: true });

module.exports = mongoose.model('QuizResult', QuizResultSchema);
