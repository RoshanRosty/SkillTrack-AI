const express = require('express');
const Interview = require('../models/Interview');
const protect = require('../middleware/authmiddleware');

const {
  generateInterviewQuestion,
  evaluateInterviewAnswer
} = require('../services/aiService');

const router = express.Router();

// Start a new interview
router.post('/start', protect, async (req, res) => {
  try {
    const { role, difficulty } = req.body;

    if (!role || !role.trim()) {
      return res.status(400).json({
        message: 'Please enter an interview role.'
      });
    }

    const selectedDifficulty = ['Beginner', 'Intermediate', 'Advanced']
      .includes(difficulty) ? difficulty : 'Beginner';

    const question = await generateInterviewQuestion(
      role.trim(),
      selectedDifficulty
    );

    const interview = await Interview.create({
      user: req.user._id,
      role: role.trim(),
      difficulty: selectedDifficulty,
      questions: [{ question }]
    });

    res.status(201).json({
      message: 'Interview started successfully!',
      interview,
      question
    });

  } catch (error) {
    console.error('Interview Start Error:', error.message);
    res.status(500).json({
      message: 'Unable to start interview.'
    });
  }
});

// Submit answer and receive AI evaluation
router.post('/:id/answer', protect, async (req, res) => {
  try {
    const { answer } = req.body;

    if (typeof answer !== 'string' || !answer.trim()) {
      return res.status(400).json({
        message: 'Please provide your answer.'
      });
    }

    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found.'
      });
    }

    if (interview.status === 'Completed') {
      return res.status(400).json({
        message: 'This interview is already completed.'
      });
    }

    const currentQuestion = interview.questions[interview.questions.length - 1];

    if (!currentQuestion || currentQuestion.answer) {
      return res.status(400).json({
        message: 'No unanswered question is available.'
      });
    }

    const feedback = await evaluateInterviewAnswer(
      interview.role,
      currentQuestion.question,
      answer.trim()
    );

    currentQuestion.answer = answer.trim();
    currentQuestion.feedback = feedback;

    await interview.save();

    res.json({
      message: 'Answer evaluated successfully!',
      feedback,
      interview
    });

  } catch (error) {
    console.error('Interview Answer Error:', error.message);
    res.status(500).json({
      message: 'Unable to evaluate your answer.'
    });
  }
});
// Generate next interview question
router.post('/:id/next', protect, async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found.'
      });
    }

    if (interview.status === 'Completed') {
      return res.status(400).json({
        message: 'This interview is already completed.'
      });
    }

    const lastQuestion =
      interview.questions[interview.questions.length - 1];

    if (!lastQuestion || !lastQuestion.answer) {
      return res.status(400).json({
        message: 'Please answer the current question first.'
      });
    }

    const previousQuestions = interview.questions.map(
      item => item.question
    );

    const question = await generateInterviewQuestion(
      interview.role,
      interview.difficulty,
      previousQuestions
    );

    interview.questions.push({ question });
    await interview.save();

    res.json({
      message: 'Next question generated successfully!',
      question,
      interview
    });

  } catch (error) {
    console.error('Next Question Error:', error.message);
    res.status(500).json({
      message: 'Unable to generate the next question.'
    });
  }
});
// Complete an interview
router.put('/:id/complete', protect, async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found.'
      });
    }

    const lastQuestion =
      interview.questions[interview.questions.length - 1];

    if (lastQuestion && !lastQuestion.answer) {
      return res.status(400).json({
        message: 'Please answer the current question before ending.'
      });
    }

    interview.status = 'Completed';
    await interview.save();

    res.json({
      message: 'Interview completed successfully!',
      interview
    });

  } catch (error) {
    console.error('Complete Interview Error:', error.message);
    res.status(500).json({
      message: 'Unable to complete interview.'
    });
  }
});

// Get interview history
router.get('/', protect, async (req, res) => {
  try {
    const interviews = await Interview.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    res.json(interviews);

  } catch (error) {
    res.status(500).json({
      message: 'Unable to load interview history.'
    });
  }
});

module.exports = router;