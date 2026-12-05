const express = require('express');
const Skill = require('../models/Skill');
const protect = require('../middleware/authmiddleware');

const router = express.Router();

// GET ALL SKILLS OF LOGGED-IN USER
router.get('/', protect, async (req, res) => {
  try {
    const skills = await Skill.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch skills' });
  }
});

// ADD NEW SKILL
router.post('/', protect, async (req, res) => {
  try {
    const { name, level, progress } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Skill name is required'
      });
    }

    const skill = await Skill.create({
      user: req.user._id,
      name: name.trim(),
      level: level || 'Beginner',
      progress: progress ?? 0
    });

    res.status(201).json({
      message: 'Skill added successfully',
      skill
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to add skill'
    });
  }
});

// UPDATE SKILL
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, level, progress } = req.body;

    const skill = await Skill.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!skill) {
      return res.status(404).json({
        message: 'Skill not found'
      });
    }

    if (name !== undefined) skill.name = name.trim();
    if (level !== undefined) skill.level = level;
    if (progress !== undefined) skill.progress = progress;

    await skill.save();

    res.json({
      message: 'Skill updated successfully',
      skill
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to update skill'
    });
  }
});

// DELETE SKILL
router.delete('/:id', protect, async (req, res) => {
  try {
    const skill = await Skill.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!skill) {
      return res.status(404).json({
        message: 'Skill not found'
      });
    }

    res.json({
      message: 'Skill deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to delete skill'
    });
  }
});

module.exports = router;