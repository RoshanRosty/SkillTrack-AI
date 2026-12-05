const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const protect = require('../middleware/authmiddleware');
const { generateResumeAnalysis } = require('../services/aiService');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed.'));
    }
  }
});

router.post('/analyze', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: 'Please upload a PDF resume.'
      });
    }

    const parsedPDF = await pdfParse(req.file.buffer);
    const resumeText = parsedPDF.text.trim();

    if (!resumeText || resumeText.length < 50) {
      return res.status(400).json({
        message: 'Could not extract enough text. Please upload a readable PDF.'
      });
    }

    const analysis = await generateResumeAnalysis(resumeText);

    res.json({
      message: 'Resume analyzed successfully!',
      analysis
    });
  } catch (error) {
    console.error('Resume Analysis Error:', error.message);

    res.status(500).json({
      message: 'Resume analysis failed. Please try again.'
    });
  }
});

module.exports = router;