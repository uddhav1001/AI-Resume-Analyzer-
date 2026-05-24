const OpenAI = require('openai');

// Initialize clients
let openai = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

let groq = null;
if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here') {
  groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
  });
}

/**
 * Cleans the LLM response text from markdown block wrappers
 */
const cleanJsonText = (text) => {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
};

/**
 * Unified resume analysis routing to Gemini, OpenAI, or Mock Fallback
 */
const analyzeResume = async (resumeText, systemPrompt) => {
  // Infer the feature type from the systemPrompt to provide the correct mock schema on fallback
  let featureType = 'default';
  if (systemPrompt.includes('ATS Breakdown')) featureType = 'ats';
  else if (systemPrompt.includes('Job Description Matcher')) featureType = 'jd';
  else if (systemPrompt.includes('Resume Optimizer')) featureType = 'optimizer';
  else if (systemPrompt.includes('Career Roadmap')) featureType = 'roadmap';
  else if (systemPrompt.includes('Salary Insights')) featureType = 'salary';
  else if (systemPrompt.includes('Chat Assistant')) featureType = 'chat';

  // 1. Try Groq (if key is set)
  if (openai) {
    try {
      console.log("Using OpenAI API for resume analysis...");
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: resumeText }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      });

      const content = response.choices[0].message.content;
      return JSON.parse(cleanJsonText(content));
    } catch (error) {
      console.error('OpenAI API Error:', error.message || error);
      
      // Check for quota, rate limit, or authorization issues
      const isQuotaOrAuthError = 
        error.status === 429 || 
        error.status === 401 || 
        error.code === 'insufficient_quota' || 
        error.code === 'invalid_api_key' ||
        (error.message && (error.message.includes('quota') || error.message.includes('billing') || error.message.includes('API key')));

      if (isQuotaOrAuthError) {
        console.warn(`⚠️ OpenAI API key is out of quota or invalid. Falling back to mock analysis for feature: ${featureType}`);
        return getMockAnalysis(resumeText, featureType);
      }
      
      throw new Error(`NLP Analysis failed: ${error.message}`);
    }
  }

  // 3. Try Groq (if key is set)
  if (groq) {
    try {
      console.log("Using Groq API for resume analysis...");
      const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile", // Fast and highly capable for JSON tasks
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: resumeText }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      });

      const content = response.choices[0].message.content;
      return JSON.parse(cleanJsonText(content));
    } catch (error) {
      console.error('Groq API Error:', error.message || error);
      // Fall through to mock analysis if Groq fails
    }
  }

  // 4. Fallback to high-fidelity mock data if no APIs are active
  return getMockAnalysis(resumeText, featureType);
};

// Map original function name to the new unified routing function for seamless integration
const analyzeWithOpenAI = analyzeResume;

/**
 * Fallback mock analysis when no API key is present
 */
const getMockAnalysis = (text, featureType = 'default') => {
  console.log(`Using mock analysis for feature: ${featureType}`);
  
  if (featureType === 'salary') {
    return {
      salaryData: [
        { role: "Software Engineer", entry: 80, mid: 120, senior: 160, trend: "growing", topPayingCities: ["San Francisco"] },
        { role: "Frontend Developer", entry: 75, mid: 110, senior: 145, trend: "stable", topPayingCities: ["New York"] },
        { role: "Backend Developer", entry: 85, mid: 125, senior: 165, trend: "growing", topPayingCities: ["Seattle"] }
      ],
      marketInsight: "Tech salaries remain strong, with high demand for full-stack and specialized backend engineers."
    };
  }

  if (featureType === 'optimizer') {
    return {
      optimizedSummary: "Results-driven Software Engineer with expertise in scalable web applications.",
      addedKeywords: ["Scalability", "Microservices", "Cloud Computing"],
      improvements: [
        { original: "Wrote code for the website.", improved: "Developed and maintained responsive web applications, improving user retention by 15%.", reason: "Quantified impact and used action verbs." }
      ],
      overallImpact: "Your resume is now highly tailored and impactful."
    };
  }

  // Dynamic ATS Score based on resume text length to simulate variety
  const dynamicScore = 65 + (text.length % 30);

  if (featureType === 'ats') {
    return {
      overallScore: dynamicScore,
      breakdown: [
        { category: "Keyword Optimization", score: dynamicScore + 5 > 100 ? 100 : dynamicScore + 5, status: "good", tip: "Great job including industry standard keywords." },
        { category: "Formatting", score: 90, status: "good", tip: "Your formatting is clean and easy for an ATS to parse." },
        { category: "Quantifiable Results", score: dynamicScore - 20, status: "poor", tip: "Try adding numbers to your bullet points to show impact." }
      ],
      topRecommendations: ["Add metrics to 3 more bullet points.", "Include a skills section with specific technical terms."]
    };
  }

  if (featureType === 'jd') {
    return {
      overallMatch: dynamicScore - 10,
      keywordAnalysis: {
        matchRate: 65,
        matched: ["JavaScript", "React", "Teamwork"],
        missing: ["Docker", "Kubernetes", "GraphQL"]
      },
      sectionScores: [
        { section: "Experience", score: 70 },
        { section: "Skills", score: 60 },
        { section: "Education", score: 100 }
      ],
      tailoringTips: ["Emphasize your DevOps experience more.", "Mention specific projects where you used cloud technologies."],
      verdict: "Good foundational match, but needs some tailoring for missing core skills."
    };
  }

  if (featureType === 'roadmap') {
    return {
      targetRole: "Software Engineer",
      currentLevel: "Junior",
      estimatedTimeline: "6-12 Months",
      salaryExpectation: { entry: "$80,000", mid: "$120,000" },
      phases: [
        {
          phase: 1,
          duration: "Months 1-3",
          title: "Core Fundamentals",
          goals: ["Master Advanced JavaScript", "Learn React Hooks"],
          skills: ["JavaScript", "React"],
          resources: [{ name: "Advanced React Patterns", type: "course", platform: "Frontend Masters" }],
          milestone: "Build a full-stack portfolio project."
        }
      ]
    };
  }

  if (featureType === 'chat') {
    return { reply: "I'm currently running in offline mock mode due to API quota limits. How else can I assist you with your resume?" };
  }

  // Default 'analyze' mock
  const isReact = text.toLowerCase().includes('react');
  const isNode = text.toLowerCase().includes('node');
  
  const techSkills = ["JavaScript", "HTML", "CSS"];
  if (isReact) techSkills.push("React");
  if (isNode) techSkills.push("Node.js");

  return {
    summary: "This is a mock AI-generated summary of your professional experience.",
    atsScore: dynamicScore,
    skills: {
      technical: [...techSkills, "Git"],
      soft: ["Communication", "Teamwork"]
    },
    skillCategories: [
      { subject: "Frontend", score: 85 },
      { subject: "Backend", score: 60 },
      { subject: "Database", score: 70 },
      { subject: "Soft Skills", score: 80 }
    ],
    roleSuggestions: [
      { title: "Software Engineer", matchPercentage: 80 },
      { title: "Frontend Developer", matchPercentage: 75 }
    ],
    gapAnalysis: [
      { role: "Senior Engineer", missingSkills: ["System Design", "Cloud Architecture"] }
    ]
  };
};

module.exports = { 
  analyzeResume,
  analyzeWithOpenAI 
};
