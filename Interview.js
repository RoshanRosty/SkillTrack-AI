const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  role: {
    type: String,
    required: true
  },

  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },

  questions: [
    {
      question: {
        type: String,
        required: true
      },

      answer: {
        type: String,
        default: ''
      },

      score: {
        type: Number,
        min: 0,
        max: 100,
        default: null
      },

      feedback: {
        type: String,
        default: ''
      }
    }
  ],

  status: {
    type: String,
    enum: ['In Progress', 'Completed'],
    default: 'In Progress'
  }

}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);