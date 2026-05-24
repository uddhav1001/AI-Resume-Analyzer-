const { parseResume } = require('../services/resumeParser');
const { analyzeWithOpenAI, analyzeResume } = require('../services/nlpService');
const {
  buildResumeAnalysisPrompt,
  buildATSBreakdownPrompt,
  buildJDMatcherPrompt,
  buildResumeOptimizerPrompt,
  buildChatSystemPrompt,
  buildRoadmapPrompt,
  buildSalaryInsightsPrompt,
} = require('../utils/promptBuilder');

/**
 * Handle resume upload and analysis
 */
const uploadAndAnalyze = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No resume file uploaded' });
    }

    const filePath = req.file.path;
    const mimetype = req.file.mimetype;

    // 1. Parse document to extract text
    const extractedText = await parseResume(filePath, mimetype);

    // 2. Build NLP prompt
    const prompt = buildResumeAnalysisPrompt();

    // 3. Analyze with AI
    const analysisResult = await analyzeResume(extractedText, prompt);

    // 4. Return result
    return res.status(200).json({
      success: true,
      message: 'Resume analyzed successfully',
      data: {
        rawText: extractedText.substring(0, 2000), // Return more text for editor/chat
        fullText: extractedText,
        ...analysisResult
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Feature 1: ATS Score Breakdown with detailed sub-scores and tips
 */
const getATSBreakdown = async (req, res, next) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText) {
      return res.status(400).json({ success: false, message: 'resumeText is required' });
    }

    const prompt = buildATSBreakdownPrompt();
    const result = await analyzeResume(resumeText, prompt);

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Feature 2: JD vs Resume Matcher
 */
const matchJobDescription = async (req, res, next) => {
  try {
    const { resumeText, jobDescription } = req.body;
    if (!resumeText || !jobDescription) {
      return res.status(400).json({ success: false, message: 'resumeText and jobDescription are required' });
    }

    const prompt = buildJDMatcherPrompt();
    const combinedInput = `
=== RESUME TEXT ===
${resumeText}

=== JOB DESCRIPTION ===
${jobDescription}
`;
    const result = await analyzeResume(combinedInput, prompt);

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Feature 4: AI Resume Optimizer / Rewriter
 */
const optimizeResume = async (req, res, next) => {
  try {
    const { resumeText, targetRole } = req.body;
    if (!resumeText || !targetRole) {
      return res.status(400).json({ success: false, message: 'resumeText and targetRole are required' });
    }

    const prompt = buildResumeOptimizerPrompt(targetRole);
    const result = await analyzeResume(resumeText, prompt);

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Feature 8: AI Resume Chat Assistant — single message turn
 */
const chatWithResume = async (req, res, next) => {
  try {
    const { resumeText, message, history } = req.body;
    if (!resumeText || !message) {
      return res.status(400).json({ success: false, message: 'resumeText and message are required' });
    }

    const systemPrompt = buildChatSystemPrompt(resumeText);

    // Build conversation context
    let conversationContext = '';
    if (history && history.length > 0) {
      conversationContext = history
        .slice(-6) // Last 6 messages for context window efficiency
        .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
        .join('\n');
      conversationContext += '\n';
    }
    conversationContext += `User: ${message}`;

    const result = await analyzeResume(conversationContext, systemPrompt);

    // The AI returns a JSON — for chat we want plain text
    let reply;
    if (typeof result === 'string') {
      reply = result;
    } else if (result.reply) {
      reply = result.reply;
    } else if (result.response) {
      reply = result.response;
    } else {
      // AI returned structured JSON for a chat prompt — extract any text field
      reply = result.message || result.answer || result.text || JSON.stringify(result);
    }

    return res.status(200).json({ success: true, data: { reply } });
  } catch (error) {
    next(error);
  }
};

/**
 * Feature 10: Career Roadmap Generator
 */
const generateRoadmap = async (req, res, next) => {
  try {
    const { resumeText, targetRole } = req.body;
    if (!resumeText || !targetRole) {
      return res.status(400).json({ success: false, message: 'resumeText and targetRole are required' });
    }

    const prompt = buildRoadmapPrompt(targetRole);
    const result = await analyzeResume(resumeText, prompt);

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadAndAnalyze,
  getATSBreakdown,
  matchJobDescription,
  optimizeResume,
  chatWithResume,
  generateRoadmap,
};
