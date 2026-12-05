const express = require('express');
const Job = require('../models/job');
const protect = require('../middleware/authmiddleware');

const router = express.Router();

// GET ALL JOB APPLICATIONS
router.get('/', protect, async (req, res) => {
  try {
    const jobs = await Job.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch job applications'
    });
  }
});

// ADD NEW JOB APPLICATION
router.post('/', protect, async (req, res) => {
  try {
    const { company, position, status } = req.body;

    if (!company?.trim() || !position?.trim()) {
      return res.status(400).json({
        message: 'Company and job role are required'
      });
    }

    const job = await Job.create({
      user: req.user._id,
      company: company.trim(),
      position: position.trim(),
      status: status || 'Applied'
    });

    res.status(201).json({
      message: 'Job application added successfully',
      job
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to add job application'
    });
  }
});

// UPDATE APPLICATION STATUS
router.put('/:id', protect, async (req, res) => {
  try {
    const { status } = req.body;

    const job = await Job.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!job) {
      return res.status(404).json({
        message: 'Job application not found'
      });
    }

    if (status !== undefined) {
      job.status = status;
    }

    await job.save();

    res.json({
      message: 'Job application updated successfully',
      job
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to update job application'
    });
  }
});

// DELETE JOB APPLICATION
router.delete('/:id', protect, async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!job) {
      return res.status(404).json({
        message: 'Job application not found'
      });
    }

    res.json({
      message: 'Job application deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to delete job application'
    });
  }
});

module.exports = router;