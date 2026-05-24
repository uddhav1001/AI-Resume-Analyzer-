import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSearch, Target, Zap, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="container" style={styles.container}>
      {/* Hero Section */}
      <section style={styles.hero} className="animate-fade-in">
        <div style={styles.badge}>✨ AI-Powered Career Growth</div>
        <h1 style={styles.title}>
          Unlock Your Potential with <br />
          <span className="text-gradient">Intelligent Resume Analysis</span>
        </h1>
        <p style={styles.subtitle}>
          Upload your resume and let our advanced NLP engine extract skills, calculate your ATS score, and match you with your dream job in seconds.
        </p>
        <div style={styles.ctaGroup}>
          <button className="btn btn-primary" onClick={() => navigate('/upload')} style={styles.mainCta}>
            Get Started Now <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* Features Section */}
      <section style={styles.features}>
        <FeatureCard 
          icon={<FileSearch size={32} color="var(--accent-cyan)" />}
          title="Deep NLP Analysis"
          description="We read beyond keywords. Our AI understands context, extracting both technical and soft skills accurately."
          delay="0.2s"
        />
        <FeatureCard 
          icon={<Target size={32} color="var(--accent-purple)" />}
          title="ATS Scoring"
          description="See exactly how applicant tracking systems view your resume and get actionable tips to improve your score."
          delay="0.4s"
        />
        <FeatureCard 
          icon={<Zap size={32} color="var(--accent-pink)" />}
          title="Smart Job Matching"
          description="Stop guessing. We match your extracted profile against real job requirements to find your perfect fit."
          delay="0.6s"
        />
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, delay }) => (
  <div className="glass-panel glass-panel-hover animate-fade-in" style={{...styles.card, animationDelay: delay}}>
    <div style={styles.iconWrapper}>{icon}</div>
    <h3 style={styles.cardTitle}>{title}</h3>
    <p style={styles.cardDesc}>{description}</p>
  </div>
);

const styles = {
  container: {
    paddingTop: '80px',
    paddingBottom: '80px',
  },
  hero: {
    textAlign: 'center',
    maxWidth: '800px',
    margin: '0 auto',
    marginBottom: '80px',
  },
  badge: {
    display: 'inline-block',
    padding: '8px 16px',
    background: 'rgba(124, 58, 237, 0.1)',
    color: 'var(--accent-purple-light)',
    borderRadius: '20px',
    fontFamily: 'var(--font-heading)',
    fontWeight: 600,
    fontSize: '0.9rem',
    marginBottom: '24px',
    border: '1px solid rgba(124, 58, 237, 0.2)',
  },
  title: {
    fontSize: 'clamp(2.5rem, 5vw, 4rem)',
    marginBottom: '24px',
    letterSpacing: '-1px',
  },
  subtitle: {
    fontSize: '1.2rem',
    color: 'var(--text-secondary)',
    marginBottom: '40px',
    maxWidth: '600px',
    margin: '0 auto 40px auto',
  },
  ctaGroup: {
    display: 'flex',
    justifyContent: 'center',
  },
  mainCta: {
    padding: '16px 32px',
    fontSize: '1.1rem',
    animation: 'pulse-glow 2s infinite',
  },
  features: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '32px',
  },
  card: {
    padding: '40px 32px',
    textAlign: 'center',
    opacity: 0,
  },
  iconWrapper: {
    display: 'inline-flex',
    padding: '16px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '16px',
    marginBottom: '24px',
  },
  cardTitle: {
    fontSize: '1.5rem',
    marginBottom: '16px',
  },
  cardDesc: {
    color: 'var(--text-secondary)',
  }
};

export default LandingPage;
