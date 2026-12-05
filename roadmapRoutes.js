const express = require('express');
const Roadmap = require('../models/Roadmap');
const protect = require('../middleware/authmiddleware');

const router = express.Router();

const initialTopics = [
  {
    title: 'Programming Fundamentals',
    description: 'Variables, data types, loops and conditions'
  },
  {
    title: 'Python Programming',
    description: 'Functions, lists, dictionaries and modules'
  },
  {
    title: 'Object Oriented Programming',
    description: 'Classes, objects, inheritance and polymorphism'
  },
  {
    title: 'SQL and Database',
    description: 'Queries, joins and database management'
  },
  {
    title: 'Data Structures and Algorithms',
    description: 'Arrays, sorting, searching and problem solving'
  },
  {
    title: 'Projects and Portfolio',
    description: 'Build practical projects and upload them to GitHub'
  }
];

// GET USER ROADMAP
router.get('/', protect, async (req, res) => {
  try {
    let roadmap = await Roadmap.findOne({
      user: req.user._id
    });

    // Create a default roadmap for a new user
    if (!roadmap) {
      roadmap = await Roadmap.create({
        user: req.user._id,
        career: 'Python Developer',
        topics: initialTopics
      });
    }

    res.json(roadmap);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to load roadmap'
    });
  }
});

// UPDATE CAREER GOAL
router.put('/career', protect, async (req, res) => {
  try {
    const { career } = req.body;

    if (!career || !career.trim()) {
      return res.status(400).json({
        message: 'Career goal is required'
      });
    }

    const roadmap = await Roadmap.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: { career: career.trim() },
        $setOnInsert: { topics: initialTopics }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.json({
      message: 'Career goal updated successfully',
      roadmap
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to update career goal'
    });
  }
});

// UPDATE TOPIC COMPLETION
router.put('/topic/:id', protect, async (req, res) => {
  try {
    const { done } = req.body;

    if (typeof done !== 'boolean') {
      return res.status(400).json({
        message: 'A valid completion status is required'
      });
    }

    const roadmap = await Roadmap.findOneAndUpdate(
      {
        user: req.user._id,
        'topics._id': req.params.id
      },
      {
        $set: {
          'topics.$.done': done
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!roadmap) {
      return res.status(404).json({
        message: 'Roadmap topic not found'
      });
    }

    res.json({
      message: 'Learning progress updated successfully',
      roadmap
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to update learning progress'
    });
  }
});

module.exports = router;