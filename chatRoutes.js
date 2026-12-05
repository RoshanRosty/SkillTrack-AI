const express = require('express');
const Chat = require('../models/Chat');
const protect = require('../middleware/authmiddleware');
const { generateCareerResponse } = require('../services/aiService');

const router = express.Router();

// GET CHAT HISTORY
router.get('/', protect, async (req, res) => {
  try {
    let chat = await Chat.findOne({
      user: req.user._id
    });

    if (!chat) {
      chat = await Chat.create({
        user: req.user._id,
        messages: []
      });
    }

    res.json(chat);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to load chat history'
    });
  }
});

// SEND MESSAGE AND GENERATE AI RESPONSE
router.post('/', protect, async (req, res) => {
  try {
    const { content } = req.body;

    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({
        message: 'A valid message is required'
      });
    }

    if (content.trim().length > 4000) {
      return res.status(400).json({
        message: 'Message must be 4000 characters or fewer'
      });
    }

    let chat = await Chat.findOne({
      user: req.user._id
    });

    if (!chat) {
      chat = new Chat({
        user: req.user._id,
        messages: []
      });
    }

    // Save user message
    chat.messages.push({
      role: 'user',
      content: content.trim()
    });

    await chat.save();

    // Prepare recent conversation for AI
    const conversation = chat.messages
      .slice(-12)
      .map(item => ({
        role: item.role,
        content: item.content
      }));

    // Generate AI response
    const aiReply = await generateCareerResponse(conversation);

    if (!aiReply) {
      throw new Error('AI returned an empty response');
    }

    // Save AI response
    chat.messages.push({
      role: 'assistant',
      content: aiReply
    });

    await chat.save();

    res.status(201).json({
      message: 'AI response generated successfully',
      reply: aiReply,
      chat
    });

  } catch (error) {
    console.error('Career AI Error:', error.message);

    res.status(500).json({
      message: 'Unable to generate AI response. Please check your API configuration and try again.'
    });
  }
});

// CLEAR CHAT HISTORY
router.delete('/', protect, async (req, res) => {
  try {
    await Chat.findOneAndDelete({
      user: req.user._id
    });

    res.json({
      message: 'Chat history cleared successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to clear chat history'
    });
  }
});

module.exports = router;