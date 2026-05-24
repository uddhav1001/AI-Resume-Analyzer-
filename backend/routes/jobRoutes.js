const express = require('express');
const router = express.Router();
const { matchJobs, getLiveJobs, getSalaryInsights } = require('../controllers/jobController');

// POST /api/jobs/match — skill-based job matching
router.post('/match', matchJobs);

// GET /api/jobs/live — Feature 5: extended live job listings
router.get('/live', getLiveJobs);

// POST /api/jobs/salary-insights — Feature 9: salary data for roles
router.post('/salary-insights', getSalaryInsights);

module.exports = router;
