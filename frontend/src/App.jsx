import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { BrainCircuit } from 'lucide-react';

import LandingPage from './pages/LandingPage';
import UploadPage from './pages/UploadPage';
import AnalysisPage from './pages/AnalysisPage';
import HistoryPage from './pages/HistoryPage';
import RoadmapPage from './pages/RoadmapPage';
import EditorPage from './pages/EditorPage';
import './App.css';

function App() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-secondary)' }}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#fff',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            fontFamily: 'var(--font-body)',
            fontSize: '0.9rem',
          },
          success: { iconTheme: { primary: 'var(--emerald)', secondary: '#fff' } },
          error: { iconTheme: { primary: 'var(--danger)', secondary: '#fff' } },
        }}
      />

      {/* ── Navbar ─────────────────────────────────────── */}
      <nav style={navStyles.nav}>
        <div className="container" style={navStyles.inner}>
          {/* Logo */}
          <Link to="/" style={navStyles.logo}>
            <div style={navStyles.logoIcon}>
              <BrainCircuit size={20} color="white" />
            </div>
            <span style={navStyles.logoText}>
              Nexus<span className="text-gradient">Match</span>
            </span>
          </Link>
        </div>
      </nav>

      {/* ── Page Content ───────────────────────────────── */}
      <main style={{ paddingTop: '72px', minHeight: '100vh' }}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/editor" element={<EditorPage />} />
        </Routes>
      </main>
    </div>
  );
}

const navStyles = {
  nav: {
    position: 'fixed',
    top: 0, left: 0, right: 0,
    zIndex: 100,
    background: 'rgba(255, 255, 255, 0.88)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderBottom: '1px solid var(--border)',
    boxShadow: 'var(--shadow-xs)',
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '72px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    textDecoration: 'none',
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    background: 'linear-gradient(135deg, var(--indigo), var(--violet))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'var(--shadow-indigo)',
    flexShrink: 0,
  },
  logoText: {
    fontFamily: 'var(--font-heading)',
    fontSize: '1.3rem',
    fontWeight: 800,
    letterSpacing: '-0.3px',
    color: 'var(--text-primary)',
  },
};

export default App;
