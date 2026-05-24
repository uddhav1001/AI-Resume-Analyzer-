import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE_URL });

// ─── Core Analysis ────────────────────────────────────────────────────────────
export const uploadAndAnalyzeResume = async (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  try {
    const response = await api.post('/resume/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ─── Feature 1: ATS Score Breakdown ──────────────────────────────────────────
export const getATSBreakdown = async (resumeText) => {
  try {
    const response = await api.post('/resume/ats-breakdown', { resumeText });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ─── Feature 2: JD vs Resume Matcher ─────────────────────────────────────────
export const matchJobDescription = async (resumeText, jobDescription) => {
  try {
    const response = await api.post('/resume/match-jd', { resumeText, jobDescription });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ─── Feature 4: AI Resume Optimizer ──────────────────────────────────────────
export const optimizeResume = async (resumeText, targetRole) => {
  try {
    const response = await api.post('/resume/optimize', { resumeText, targetRole });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ─── Feature 5: Job Matching ──────────────────────────────────────────────────
export const matchJobs = async (skills, preferredRole) => {
  try {
    const response = await api.post('/jobs/match', { skills, preferredRole });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getLiveJobs = async (skills = [], location = '', role = '') => {
  try {
    const response = await api.get('/jobs/live', { params: { skills, location, role } });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ─── Feature 8: AI Chat Assistant ────────────────────────────────────────────
export const chatWithResume = async (resumeText, message, history = []) => {
  try {
    const response = await api.post('/resume/chat', { resumeText, message, history });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ─── Feature 9: Salary Insights ──────────────────────────────────────────────
export const getSalaryInsights = async (roles) => {
  try {
    const response = await api.post('/jobs/salary-insights', { roles });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ─── Feature 10: Career Roadmap ──────────────────────────────────────────────
export const generateRoadmap = async (resumeText, targetRole) => {
  try {
    const response = await api.post('/resume/roadmap', { resumeText, targetRole });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export default api;
