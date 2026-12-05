const express = require('express');
const protect = require('../middleware/authmiddleware');

const router = express.Router();

// GET LOGGED-IN USER PROFILE
router.get('/profile', protect, (req, res) => {
  res.status(200).json({
    message: 'Profile retrieved successfully',
    user: req.user
  });
});

module.exports = router;