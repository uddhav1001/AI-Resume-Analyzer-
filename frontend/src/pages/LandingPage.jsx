import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileSearch, Target, Zap, ArrowRight, CheckCircle,
  TrendingUp, Award, Users, Star
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FileSearch size={24} />,
      color: 'var(--indigo)',
      soft: 'var(--indigo-soft)',
      title: 'Deep NLP Analysis',
      description: 'Our AI reads beyond keywords—understanding context to extract both technical and soft skills with high precision.',
    },
    {
      icon: <Target size={24} />,
      color: 'var(--emerald)',
      soft: 'var(--emerald-soft)',
      title: 'ATS Score Breakdown',
      description: 'Know exactly how applicant tracking systems view your resume with an actionable score and category-level tips.',
    },
    {
      icon: <Zap size={24} />,
      color: 'var(--violet)',
      soft: 'var(--violet-soft)',
      title: 'Smart Job Matching',
      description: 'Match your profile against real job listings and get a compatibility percentage for your target roles.',
    },
  ];

  const highlights = [
    'AI-powered skill extraction',
    'Real-time ATS scoring',
    'Personalized career roadmap',
    'Resume tailoring assistant',
    'Live job board matching',
    'PDF export of your analysis',
  ];

  const stats = [
    { value: '98%', label: 'Accuracy Rate', icon: <Award size={20} /> },
    { value: '10k+', label: 'Resumes Analyzed', icon: <Users size={20} /> },
    { value: '4.9★', label: 'User Rating', icon: <Star size={20} /> },
  ];

  return (
    <div>
      {/* ── Hero ──────────────────────────────────── */}
      <section style={styles.hero}>
        {/* Background decoration */}
        <div style={styles.heroBg} aria-hidden="true">
          <div style={styles.blob1} />
          <div style={styles.blob2} />
          <div style={styles.blob3} />
          <div style={styles.grid} />
        </div>

        <div className="container" style={styles.heroContent}>
          <div className="animate-fade-in" style={styles.badge}>
            <span style={styles.badgeDot} />
            <span className="badge badge-indigo">AI-Powered Career Intelligence</span>
          </div>

          <h1 style={styles.heroTitle}>
            Land Your Dream Job
            <br />
            <span className="text-gradient">10× Faster</span>
          </h1>

          <p style={styles.heroSubtitle}>
            Upload your resume. Our AI instantly analyzes your skills, calculates your ATS score,
            identifies gaps, and matches you with the right opportunities.
          </p>

          <div style={styles.ctaRow}>
            <button
              className="btn btn-primary btn-lg"
              style={styles.mainCta}
              onClick={() => navigate('/upload')}
            >
              Analyze My Resume <ArrowRight size={18} />
            </button>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Free · No signup required
            </span>
          </div>

          {/* Highlight checklist */}
          <div style={styles.highlights}>
            {highlights.map((h, i) => (
              <div key={i} style={styles.highlightItem}>
                <CheckCircle size={14} color="var(--emerald)" style={{ flexShrink: 0 }} />
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{h}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats Row */}
        <div className="container">
          <div style={styles.statsRow}>
            {stats.map((s, i) => (
              <div key={i} style={styles.statCard}>
                <div style={{ color: 'var(--indigo)', marginBottom: '8px' }}>{s.icon}</div>
                <div style={styles.statValue}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────── */}
      <section style={styles.featuresSection}>
        <div className="container">
          <div style={styles.sectionHeader}>
            <p className="section-label">What we do</p>
            <h2 style={styles.sectionTitle}>
              Everything you need to
              <br />
              <span className="text-gradient">accelerate your job search</span>
            </h2>
            <p style={styles.sectionSubtitle}>
              We combine advanced NLP with real job market data to give you the most
              actionable resume analysis available—completely free.
            </p>
          </div>

          <div style={styles.featuresGrid}>
            {features.map((f, i) => (
              <FeatureCard key={i} {...f} delay={`${i * 0.1}s`} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────── */}
      <section style={styles.ctaBanner}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', color: 'white', marginBottom: '16px' }}>
            Ready to upgrade your resume?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', marginBottom: '32px', fontSize: '1.1rem' }}>
            Join thousands of professionals who've improved their job search with NexusMatch.
          </p>
          <button
            className="btn btn-lg"
            style={{ background: 'white', color: 'var(--indigo)', fontWeight: 700, boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
            onClick={() => navigate('/upload')}
          >
            Get Started Free <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────── */}
      <footer style={styles.footer}>
        <div className="container" style={styles.footerInner}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            © 2025 NexusMatch · Built with ❤️ using NLP + AI
          </span>
          <div style={{ display: 'flex', gap: '24px' }}>
            {['Privacy', 'Terms', 'Contact'].map(l => (
              <a key={l} href="#" style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, color, soft, title, description, delay }) => (
  <div
    className="card card-hover animate-fade-in"
    style={{ padding: '32px', animationDelay: delay, animationFillMode: 'both' }}
  >
    <div style={{
      width: 52, height: 52, borderRadius: 14,
      background: soft, color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      marginBottom: '20px',
    }}>
      {icon}
    </div>
    <h3 style={{ fontSize: '1.15rem', marginBottom: '12px', fontWeight: 700 }}>{title}</h3>
    <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>{description}</p>
  </div>
);

const styles = {
  /* Hero */
  hero: {
    position: 'relative',
    paddingTop: '80px',
    paddingBottom: '60px',
    overflow: 'hidden',
    background: 'var(--bg-primary)',
    borderBottom: '1px solid var(--border)',
  },
  heroBg: { position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 },
  blob1: {
    position: 'absolute', top: -120, left: -120, width: 480, height: 480,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(79,70,229,0.08) 0%, transparent 70%)',
  },
  blob2: {
    position: 'absolute', top: -60, right: -100, width: 400, height: 400,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(124,58,237,0.06) 0%, transparent 70%)',
  },
  blob3: {
    position: 'absolute', bottom: -80, left: '35%', width: 360, height: 360,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(5,150,105,0.05) 0%, transparent 70%)',
  },
  grid: {
    position: 'absolute', inset: 0,
    backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
    backgroundSize: '40px 40px',
    opacity: 0.4,
  },
  heroContent: {
    position: 'relative', zIndex: 1,
    textAlign: 'center',
    maxWidth: 720,
    margin: '0 auto',
    paddingBottom: '56px',
  },
  badge: { marginBottom: '28px', display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center' },
  badgeDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: 'var(--emerald)',
    display: 'inline-block',
    boxShadow: '0 0 0 3px rgba(5,150,105,0.2)',
    animation: 'pulse-ring 2s infinite',
  },
  heroTitle: {
    fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
    fontWeight: 800,
    letterSpacing: '-2px',
    lineHeight: 1.1,
    marginBottom: '24px',
    color: 'var(--text-primary)',
  },
  heroSubtitle: {
    fontSize: 'clamp(1rem, 2vw, 1.2rem)',
    color: 'var(--text-secondary)',
    maxWidth: 560,
    margin: '0 auto 40px auto',
    lineHeight: 1.75,
  },
  ctaRow: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '40px',
  },
  mainCta: {
    animation: 'pulse-ring 2.5s infinite',
    fontWeight: 700,
    fontSize: '1.05rem',
    boxShadow: '0 6px 20px rgba(79, 70, 229, 0.35)',
  },
  highlights: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px 20px',
    justifyContent: 'center',
  },
  highlightItem: { display: 'flex', alignItems: 'center', gap: '6px' },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
    maxWidth: 520,
    margin: '0 auto',
    position: 'relative', zIndex: 1,
  },
  statCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: '20px 16px',
    textAlign: 'center',
    boxShadow: 'var(--shadow-sm)',
  },
  statValue: { fontSize: '1.6rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' },
  statLabel: { fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px', fontWeight: 500 },

  /* Features */
  featuresSection: {
    padding: '96px 0',
    background: 'var(--bg-secondary)',
  },
  sectionHeader: { textAlign: 'center', marginBottom: '56px' },
  sectionTitle: { fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', fontWeight: 800, letterSpacing: '-1px', marginTop: '10px', marginBottom: '16px' },
  sectionSubtitle: { color: 'var(--text-secondary)', maxWidth: 520, margin: '0 auto', lineHeight: 1.75, fontSize: '1.05rem' },
  featuresGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' },

  /* CTA Banner */
  ctaBanner: {
    padding: '80px 0',
    background: 'linear-gradient(135deg, var(--indigo-dark) 0%, var(--violet) 100%)',
  },

  /* Footer */
  footer: {
    padding: '28px 0',
    background: 'var(--bg-primary)',
    borderTop: '1px solid var(--border)',
  },
  footerInner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
};

export default LandingPage;
