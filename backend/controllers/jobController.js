const { analyzeResume } = require('../services/nlpService');
const { buildSalaryInsightsPrompt } = require('../utils/promptBuilder');

/**
 * Feature 5: Rich expanded job listings (50+ jobs across tech domains)
 */
const MOCK_JOBS = [
  // Frontend
  { id: '1', title: 'Frontend Developer', company: 'TechCorp', location: 'Remote', salary: '$85k - $115k', type: 'Full-time', requiredSkills: ['React', 'JavaScript', 'CSS', 'HTML', 'TypeScript'] },
  { id: '2', title: 'React Engineer', company: 'WebFlow Inc', location: 'New York, NY', salary: '$95k - $130k', type: 'Full-time', requiredSkills: ['React', 'Redux', 'JavaScript', 'REST APIs', 'CSS'] },
  { id: '3', title: 'UI/UX Developer', company: 'DesignStudio', location: 'Remote', salary: '$80k - $110k', type: 'Full-time', requiredSkills: ['React', 'CSS', 'Figma', 'JavaScript', 'HTML'] },
  { id: '4', title: 'Vue.js Developer', company: 'EcommerceHub', location: 'Austin, TX', salary: '$90k - $120k', type: 'Full-time', requiredSkills: ['Vue.js', 'JavaScript', 'CSS', 'REST APIs', 'HTML'] },
  { id: '5', title: 'Angular Developer', company: 'EnterpriseApps', location: 'Chicago, IL', salary: '$100k - $135k', type: 'Full-time', requiredSkills: ['Angular', 'TypeScript', 'JavaScript', 'RxJS', 'CSS'] },
  { id: '6', title: 'Next.js Developer', company: 'StartupZen', location: 'Remote', salary: '$100k - $140k', type: 'Full-time', requiredSkills: ['Next.js', 'React', 'TypeScript', 'Node.js', 'CSS'] },
  // Backend
  { id: '7', title: 'Backend Engineer', company: 'DataSystems', location: 'New York, NY', salary: '$110k - $145k', type: 'Full-time', requiredSkills: ['Node.js', 'Python', 'SQL', 'REST APIs', 'MongoDB'] },
  { id: '8', title: 'Node.js Developer', company: 'APIFactory', location: 'Remote', salary: '$95k - $125k', type: 'Full-time', requiredSkills: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'JavaScript'] },
  { id: '9', title: 'Python Backend Developer', company: 'AI Solutions', location: 'San Francisco, CA', salary: '$115k - $155k', type: 'Full-time', requiredSkills: ['Python', 'Django', 'REST APIs', 'PostgreSQL', 'Redis'] },
  { id: '10', title: 'Java Backend Engineer', company: 'FinTechCorp', location: 'Boston, MA', salary: '$120k - $160k', type: 'Full-time', requiredSkills: ['Java', 'Spring Boot', 'Microservices', 'SQL', 'Kafka'] },
  { id: '11', title: 'Go Developer', company: 'CloudNative', location: 'Remote', salary: '$125k - $165k', type: 'Full-time', requiredSkills: ['Go', 'Microservices', 'gRPC', 'Docker', 'Kubernetes'] },
  { id: '12', title: 'Ruby on Rails Developer', company: 'Marketplace Co', location: 'Portland, OR', salary: '$95k - $130k', type: 'Full-time', requiredSkills: ['Ruby', 'Ruby on Rails', 'PostgreSQL', 'REST APIs', 'JavaScript'] },
  // Full Stack
  { id: '13', title: 'Full Stack Developer', company: 'StartupX', location: 'San Francisco, CA', salary: '$125k - $160k', type: 'Full-time', requiredSkills: ['React', 'Node.js', 'MongoDB', 'AWS', 'JavaScript'] },
  { id: '14', title: 'MERN Stack Developer', company: 'WebAgency', location: 'Remote', salary: '$105k - $140k', type: 'Full-time', requiredSkills: ['MongoDB', 'Express.js', 'React', 'Node.js', 'JavaScript'] },
  { id: '15', title: 'Full Stack Engineer', company: 'SaasPlatform', location: 'Austin, TX', salary: '$120k - $155k', type: 'Full-time', requiredSkills: ['React', 'Python', 'Django', 'PostgreSQL', 'AWS'] },
  // Data Science / ML / AI
  { id: '16', title: 'Data Scientist', company: 'AI Solutions', location: 'Remote', salary: '$120k - $155k', type: 'Full-time', requiredSkills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow', 'Pandas'] },
  { id: '17', title: 'ML Engineer', company: 'DeepTech', location: 'San Jose, CA', salary: '$140k - $180k', type: 'Full-time', requiredSkills: ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'MLOps'] },
  { id: '18', title: 'NLP Engineer', company: 'LanguageAI', location: 'Remote', salary: '$135k - $175k', type: 'Full-time', requiredSkills: ['Python', 'NLP', 'PyTorch', 'Transformers', 'Machine Learning'] },
  { id: '19', title: 'AI Research Engineer', company: 'OpenResearch', location: 'Cambridge, MA', salary: '$150k - $200k', type: 'Full-time', requiredSkills: ['Python', 'Machine Learning', 'Deep Learning', 'Research', 'PyTorch'] },
  { id: '20', title: 'Data Analyst', company: 'InsightCo', location: 'Remote', salary: '$75k - $100k', type: 'Full-time', requiredSkills: ['SQL', 'Python', 'Tableau', 'Excel', 'Data Visualization'] },
  { id: '21', title: 'Data Engineer', company: 'BigData Inc', location: 'Seattle, WA', salary: '$115k - $150k', type: 'Full-time', requiredSkills: ['Python', 'Spark', 'SQL', 'Airflow', 'AWS'] },
  // DevOps / Cloud
  { id: '22', title: 'DevOps Engineer', company: 'CloudNet', location: 'Austin, TX', salary: '$115k - $150k', type: 'Full-time', requiredSkills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform'] },
  { id: '23', title: 'Cloud Architect', company: 'MegaCloud', location: 'Remote', salary: '$145k - $185k', type: 'Full-time', requiredSkills: ['AWS', 'Azure', 'Kubernetes', 'Terraform', 'Architecture'] },
  { id: '24', title: 'Site Reliability Engineer', company: 'Uptime99', location: 'San Francisco, CA', salary: '$130k - $165k', type: 'Full-time', requiredSkills: ['Kubernetes', 'Python', 'Monitoring', 'CI/CD', 'Linux'] },
  { id: '25', title: 'AWS Solutions Architect', company: 'CloudFirst', location: 'Remote', salary: '$140k - $180k', type: 'Full-time', requiredSkills: ['AWS', 'Cloud Architecture', 'Terraform', 'Docker', 'Security'] },
  { id: '26', title: 'Platform Engineer', company: 'InfraCore', location: 'Denver, CO', salary: '$120k - $155k', type: 'Full-time', requiredSkills: ['Kubernetes', 'Go', 'CI/CD', 'Docker', 'Linux'] },
  // Mobile
  { id: '27', title: 'React Native Developer', company: 'MobileFirst', location: 'Remote', salary: '$100k - $135k', type: 'Full-time', requiredSkills: ['React Native', 'JavaScript', 'React', 'iOS', 'Android'] },
  { id: '28', title: 'iOS Developer', company: 'AppStudio', location: 'Cupertino, CA', salary: '$120k - $160k', type: 'Full-time', requiredSkills: ['Swift', 'iOS', 'Xcode', 'UIKit', 'SwiftUI'] },
  { id: '29', title: 'Android Developer', company: 'AndroidWorld', location: 'Remote', salary: '$110k - $150k', type: 'Full-time', requiredSkills: ['Kotlin', 'Android', 'Jetpack Compose', 'Java', 'REST APIs'] },
  // Cybersecurity
  { id: '30', title: 'Security Engineer', company: 'SecureOps', location: 'Washington DC', salary: '$120k - $155k', type: 'Full-time', requiredSkills: ['Cybersecurity', 'Python', 'Network Security', 'Penetration Testing', 'SIEM'] },
  // Databases
  { id: '31', title: 'Database Administrator', company: 'DataVault', location: 'Remote', salary: '$95k - $130k', type: 'Full-time', requiredSkills: ['SQL', 'PostgreSQL', 'MySQL', 'Performance Tuning', 'Backup & Recovery'] },
  // QA / Testing
  { id: '32', title: 'QA Automation Engineer', company: 'TestLab', location: 'Remote', salary: '$85k - $115k', type: 'Full-time', requiredSkills: ['Selenium', 'Python', 'JavaScript', 'Cypress', 'REST APIs'] },
  // Product / PM
  { id: '33', title: 'Technical Product Manager', company: 'ProductHQ', location: 'Remote', salary: '$120k - $160k', type: 'Full-time', requiredSkills: ['Product Management', 'Agile', 'SQL', 'Communication', 'Leadership'] },
  // Blockchain
  { id: '34', title: 'Blockchain Developer', company: 'Web3Ventures', location: 'Remote', salary: '$130k - $175k', type: 'Full-time', requiredSkills: ['Solidity', 'Ethereum', 'Web3.js', 'Smart Contracts', 'JavaScript'] },
  // Internships / Junior
  { id: '35', title: 'Junior Frontend Developer', company: 'AgencyPlus', location: 'Remote', salary: '$55k - $75k', type: 'Full-time', requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'] },
  { id: '36', title: 'Junior Backend Developer', company: 'TechStart', location: 'Remote', salary: '$60k - $85k', type: 'Full-time', requiredSkills: ['Node.js', 'JavaScript', 'MongoDB', 'REST APIs', 'Git'] },
  { id: '37', title: 'Software Engineer Intern', company: 'BigTech', location: 'Seattle, WA', salary: '$40k - $55k', type: 'Internship', requiredSkills: ['Python', 'JavaScript', 'Data Structures', 'Algorithms', 'Git'] },
  { id: '38', title: 'Data Science Intern', company: 'AnalyticsCo', location: 'Remote', salary: '$35k - $50k', type: 'Internship', requiredSkills: ['Python', 'SQL', 'Machine Learning', 'Pandas', 'Statistics'] },
  // Specialized
  { id: '39', title: 'GraphQL Engineer', company: 'APIFirst', location: 'Remote', salary: '$115k - $150k', type: 'Full-time', requiredSkills: ['GraphQL', 'Node.js', 'React', 'REST APIs', 'TypeScript'] },
  { id: '40', title: 'Embedded Systems Engineer', company: 'HardwareCo', location: 'San Diego, CA', salary: '$110k - $145k', type: 'Full-time', requiredSkills: ['C', 'C++', 'Embedded Systems', 'RTOS', 'Linux'] },
  { id: '41', title: 'Game Developer', company: 'GameStudio', location: 'Remote', salary: '$90k - $130k', type: 'Full-time', requiredSkills: ['Unity', 'C#', 'Game Development', 'C++', 'OpenGL'] },
  { id: '42', title: 'Salesforce Developer', company: 'CRMPro', location: 'Remote', salary: '$95k - $130k', type: 'Full-time', requiredSkills: ['Salesforce', 'Apex', 'SOQL', 'Lightning Web Components', 'CRM'] },
  { id: '43', title: 'AR/VR Developer', company: 'ImmerseTech', location: 'Los Angeles, CA', salary: '$115k - $155k', type: 'Full-time', requiredSkills: ['Unity', 'C#', 'AR', 'VR', 'OpenXR'] },
  { id: '44', title: 'Technical Writer', company: 'DocuTech', location: 'Remote', salary: '$70k - $100k', type: 'Full-time', requiredSkills: ['Technical Writing', 'Markdown', 'API Documentation', 'Communication', 'Git'] },
  { id: '45', title: 'Scrum Master', company: 'AgilePro', location: 'Remote', salary: '$90k - $125k', type: 'Full-time', requiredSkills: ['Agile', 'Scrum', 'Jira', 'Communication', 'Leadership'] },
  { id: '46', title: 'Staff Engineer', company: 'ScaleUp', location: 'San Francisco, CA', salary: '$165k - $220k', type: 'Full-time', requiredSkills: ['System Design', 'Leadership', 'Architecture', 'Mentoring', 'Communication'] },
  { id: '47', title: 'Engineering Manager', company: 'GrowthCo', location: 'Remote', salary: '$155k - $210k', type: 'Full-time', requiredSkills: ['Leadership', 'System Design', 'Communication', 'Agile', 'Mentoring'] },
  { id: '48', title: 'Solutions Engineer', company: 'EnterpriseX', location: 'Remote', salary: '$110k - $145k', type: 'Full-time', requiredSkills: ['REST APIs', 'JavaScript', 'Communication', 'SQL', 'Python'] },
  { id: '49', title: 'Kubernetes Administrator', company: 'CloudOps', location: 'Remote', salary: '$125k - $160k', type: 'Full-time', requiredSkills: ['Kubernetes', 'Docker', 'Linux', 'CI/CD', 'Helm'] },
  { id: '50', title: 'Prompt Engineer', company: 'GenAILabs', location: 'Remote', salary: '$120k - $165k', type: 'Full-time', requiredSkills: ['Python', 'Machine Learning', 'NLP', 'LLM', 'Communication'] },
];

/**
 * Feature 5: Match a resume's extracted skills to job listings
 */
const matchJobs = async (req, res, next) => {
  try {
    const { skills, preferredRole } = req.body;

    if (!skills || !Array.isArray(skills)) {
      return res.status(400).json({ success: false, message: 'Skills array is required for matching' });
    }

    const userSkills = skills.map(s => s.toLowerCase());

    const matchedJobs = MOCK_JOBS.map(job => {
      const jobSkills = job.requiredSkills.map(s => s.toLowerCase());
      const matchedSkills = jobSkills.filter(skill => userSkills.some(us => us.includes(skill) || skill.includes(us)));
      let matchPercentage = jobSkills.length > 0 ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 0;

      if (preferredRole && job.title.toLowerCase().includes(preferredRole.toLowerCase())) {
        matchPercentage = Math.min(100, matchPercentage + 15);
      }

      return {
        ...job,
        matchPercentage,
        matchedSkillsCount: matchedSkills.length,
        totalRequiredSkills: jobSkills.length,
        matchedSkillsList: matchedSkills,
      };
    });

    matchedJobs.sort((a, b) => b.matchPercentage - a.matchPercentage);

    return res.status(200).json({
      success: true,
      data: matchedJobs.slice(0, 10), // Return top 10 matches
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Feature 5: Get live / extended job listings filtered by skills & location
 */
const getLiveJobs = async (req, res, next) => {
  try {
    const { skills = [], location = '', role = '' } = req.query;
    const skillsArr = Array.isArray(skills) ? skills : [skills].filter(Boolean);

    let filtered = MOCK_JOBS;

    if (location) {
      filtered = filtered.filter(j =>
        j.location.toLowerCase().includes(location.toLowerCase()) || j.location.toLowerCase() === 'remote'
      );
    }

    if (role) {
      filtered = filtered.filter(j => j.title.toLowerCase().includes(role.toLowerCase()));
    }

    return res.status(200).json({ success: true, data: filtered.slice(0, 20) });
  } catch (error) {
    next(error);
  }
};

/**
 * Feature 9: Get salary insights (AI-powered or static fallback)
 */
const getSalaryInsights = async (req, res, next) => {
  try {
    const { roles } = req.body;

    if (!roles || !Array.isArray(roles) || roles.length === 0) {
      return res.status(400).json({ success: false, message: 'roles array is required' });
    }

    // Try AI-powered salary insights
    try {
      const prompt = buildSalaryInsightsPrompt(roles);
      const result = await analyzeResume(roles.join(', '), prompt);
      return res.status(200).json({ success: true, data: result });
    } catch (err) {
      // Fallback to static salary data
      const staticSalaryData = roles.map(role => {
        const roleLower = role.toLowerCase();
        let entry = 70, mid = 100, senior = 135;
        if (roleLower.includes('senior') || roleLower.includes('staff')) { entry = 120; mid = 155; senior = 200; }
        else if (roleLower.includes('machine learning') || roleLower.includes('ml') || roleLower.includes('ai')) { entry = 110; mid = 145; senior = 190; }
        else if (roleLower.includes('data scientist')) { entry = 100; mid = 135; senior = 175; }
        else if (roleLower.includes('devops') || roleLower.includes('cloud') || roleLower.includes('sre')) { entry = 105; mid = 140; senior = 180; }
        else if (roleLower.includes('full stack')) { entry = 95; mid = 130; senior = 165; }
        else if (roleLower.includes('backend')) { entry = 90; mid = 125; senior = 160; }
        else if (roleLower.includes('frontend')) { entry = 80; mid = 115; senior = 150; }
        else if (roleLower.includes('mobile') || roleLower.includes('ios') || roleLower.includes('android')) { entry = 90; mid = 125; senior = 160; }
        return {
          role,
          currency: 'USD',
          entry,
          mid,
          senior,
          remote: 5,
          trend: 'growing',
          topPayingCities: ['San Francisco', 'New York', 'Seattle'],
        };
      });

      return res.status(200).json({
        success: true,
        data: {
          salaryData: staticSalaryData,
          marketInsight: 'The tech job market remains strong with growing demand for AI and cloud skills. Remote opportunities continue to expand across all seniority levels.',
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { matchJobs, getLiveJobs, getSalaryInsights };
