const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
  uploadAndAnalyze,
  getATSBreakdown,
  matchJobDescription,
  optimizeResume,
  chatWithResume,
  generateRoadmap,
} = require('../controllers/resumeController');

// POST /api/resume/analyze — Feature: core analysis
router.post('/analyze', upload.single('resume'), uploadAndAnalyze);

// POST /api/resume/ats-breakdown — Feature 1: detailed ATS sub-scores
router.post('/ats-breakdown', getATSBreakdown);

// POST /api/resume/match-jd — Feature 2: JD vs Resume matcher
router.post('/match-jd', matchJobDescription);

// POST /api/resume/optimize — Feature 4: AI resume rewriter
router.post('/optimize', optimizeResume);

// POST /api/resume/chat — Feature 8: AI chat assistant
router.post('/chat', chatWithResume);

// POST /api/resume/roadmap — Feature 10: Career roadmap generator
router.post('/roadmap', generateRoadmap);

module.exports = router;
