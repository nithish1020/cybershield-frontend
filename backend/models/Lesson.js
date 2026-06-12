const mongoose = require('mongoose');

const LessonSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add a lesson title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a lesson description']
  },
  content: {
    type: String,
    required: [true, 'Please add detailed content']
  },
  examples: {
    type: [String],
    default: []
  },
  tips: {
    type: [String],
    default: []
  },
  order: {
    type: Number,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Lesson', LessonSchema);
