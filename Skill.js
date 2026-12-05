const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  name: {
    type: String,
    required: true,
    trim: true
  },

  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },

  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }

}, {
  timestamps: true
});

module.exports = mongoose.model('Skill', skillSchema);