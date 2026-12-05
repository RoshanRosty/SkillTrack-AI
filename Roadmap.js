const mongoose = require('mongoose');

const roadmapSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },

  career: {
    type: String,
    required: true,
    default: 'Python Developer'
  },

  topics: [
    {
      title: {
        type: String,
        required: true
      },

      description: {
        type: String,
        default: ''
      },

      done: {
        type: Boolean,
        default: false
      }
    }
  ]

}, {
  timestamps: true
});

module.exports = mongoose.model('Roadmap', roadmapSchema);