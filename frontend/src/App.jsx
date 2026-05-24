import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { BrainCircuit, History } from 'lucide-react';

import LandingPage from './pages/LandingPage';
import UploadPage from './pages/UploadPage';
import AnalysisPage from './pages/AnalysisPage';
import HistoryPage from './pages/HistoryPage';
import RoadmapPage from './pages/RoadmapPage';
import EditorPage from './pages/EditorPage';
import ChatAssistant from './components/ChatAssistant';

function App() {
  const location = useLocation();

  return (
    <div className="app-container">
      <Toaster position="top-right" toastOptions={{
        style: {
          background: '#1a1a3e', color: '#fff', border: '1px solid rgba(255, 255, 255, 0.1)',
        },
      }} />
      
      <nav style={styles.navbar} className="glass-panel">
        <div className="container" style={styles.navContainer}>
          <Link to="/" style={styles.logo}>
            <BrainCircuit color="var(--accent-cyan)" size={28} />
            <span style={styles.logoText}>Nexus<span className="text-gradient">Match</span></span>
          </Link>
          <div style={styles.navLinks}>
            {location.pathname !== '/' && (
              <>
                <Link to="/history" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>
                  <History size={16} /> History
                </Link>
                <Link to="/upload" className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                  Analyze Resume
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main style={styles.main}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/editor" element={<EditorPage />} />
        </Routes>
      </main>

      {/* Global AI Chat Assistant */}
      <ChatAssistant />
    </div>
  );
}

const styles = {
  navbar: { position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none', padding: '16px 0' },
  navContainer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  logo: { display: 'flex', alignItems: 'center', gap: '12px' },
  logoText: { fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.5px' },
  navLinks: { display: 'flex', gap: '24px', alignItems: 'center' },
  main: { paddingTop: '80px', minHeight: '100vh' }
};

export default App;
