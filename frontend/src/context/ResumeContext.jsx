import React, { createContext, useState, useContext, useEffect } from 'react';

const ResumeContext = createContext();
export const useResume = () => useContext(ResumeContext);

const HISTORY_KEY = 'nexusmatch_resume_history';

export const ResumeProvider = ({ children }) => {
  const [resumeData, setResumeData] = useState(null);
  const [jobMatches, setJobMatches] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rawResumeText, setRawResumeText] = useState('');   // full text for chat/editor/optimizer
  const [chatMessages, setChatMessages] = useState([]);      // Feature 8: chat history
  const [resumeHistory, setResumeHistory] = useState(() => { // Feature 7: analysis history
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  // Sync history to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(resumeHistory));
    } catch { /* quota exceeded */ }
  }, [resumeHistory]);

  /** Called after every successful analysis — saves to history */
  const addToHistory = (data, fileName = 'Resume') => {
    const entry = {
      id: Date.now().toString(),
      fileName,
      analyzedAt: new Date().toISOString(),
      atsScore: data.atsScore,
      topRole: data.roleSuggestions?.[0]?.title || 'Unknown',
      skills: data.skills?.technical?.slice(0, 5) || [],
      snapshot: data,
    };
    setResumeHistory(prev => [entry, ...prev].slice(0, 20)); // keep last 20
  };

  const clearHistory = () => setResumeHistory([]);

  const restoreFromHistory = (entry) => {
    setResumeData(entry.snapshot);
    setJobMatches(null);
    setChatMessages([]);
  };

  const addChatMessage = (role, content) => {
    setChatMessages(prev => [...prev, { role, content, timestamp: new Date() }]);
  };

  const clearChat = () => setChatMessages([]);

  const value = {
    resumeData, setResumeData,
    jobMatches, setJobMatches,
    isLoading, setIsLoading,
    error, setError,
    rawResumeText, setRawResumeText,
    chatMessages, addChatMessage, clearChat,
    resumeHistory, addToHistory, clearHistory, restoreFromHistory,
  };

  return (
    <ResumeContext.Provider value={value}>
      {children}
    </ResumeContext.Provider>
  );
};
