import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResume } from '../context/ResumeContext';
import { getLiveJobs } from '../services/api';
import {
  Target, Briefcase, AlertTriangle, Award, ExternalLink,
  Loader2, Map, LayoutDashboard, Wrench, Search, Download,
  TrendingUp, CheckCircle2, XCircle, MinusCircle, History, Bot
} from 'lucide-react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer
} from 'recharts';

import ATSBreakdownCard from '../components/ATSBreakdownCard';
import JDMatcherPanel from '../components/JDMatcherPanel';
import ResumeOptimizerPanel from '../components/ResumeOptimizerPanel';
import SalaryInsightsCard from '../components/SalaryInsightsCard';
import ChatAssistant from '../components/ChatAssistant';

const navItems = [
  { id: 'overview',  label: 'Overview',        icon: <LayoutDashboard size={17} /> },
  { id: 'career',    label: 'Career Planner',   icon: <Map size={17} /> },
  { id: 'tailoring', label: 'Resume Tailoring', icon: <Wrench size={17} /> },
  { id: 'jobs',      label: 'Job Matches',      icon: <Search size={17} /> },
  { id: 'chat',      label: 'AI Chat Assistant',icon: <Bot size={17} /> },
  { id: 'history',   label: 'History',          icon: <History size={17} /> },
];

const AnalysisPage = () => {
  const navigate = useNavigate();
  const { resumeData, rawResumeText, jobMatches, setJobMatches } = useResume();
  const [isMatchingJobs, setIsMatchingJobs] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    if (!resumeData) { navigate('/upload'); return; }
    const fetchJobs = async () => {
      setIsMatchingJobs(true);
      try {
        const topRole = resumeData.roleSuggestions?.[0]?.title || '';
        const allSkills = [...(resumeData.skills?.technical || []), ...(resumeData.skills?.soft || [])];
        const result = await getLiveJobs(allSkills, '', topRole);
        setJobMatches(result.data);
      } catch (e) { console.error('Job matching failed:', e); }
      finally { setIsMatchingJobs(false); }
    };
    if (!jobMatches) fetchJobs();
  }, [resumeData, navigate, jobMatches, setJobMatches]);

  if (!resumeData) return null;

  const renderFormattedText = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, lineIdx) => {
      const trimmed = line.trim();
      if (!trimmed) return null;
      const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
      const cleanLine = isBullet ? trimmed.substring(2) : trimmed;
      const parts = cleanLine.split(/(\*\*.*?\*\*)/g);
      const content = parts.map((part, partIdx) => {
        if (part.startsWith('**') && part.endsWith('**'))
          return <strong key={partIdx} style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{part.slice(2, -2)}</strong>;
        return part;
      });
      if (isBullet)
        return <li key={lineIdx} style={{ marginLeft: '20px', marginBottom: '6px', color: 'var(--text-secondary)', lineHeight: 1.65 }}>{content}</li>;
      return <p key={lineIdx} style={{ marginBottom: '10px', color: 'var(--text-secondary)', lineHeight: 1.75 }}>{content}</p>;
    });
  };

  return (
    <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh' }}>

      {/* ── Layout ─────────────────────────────────── */}
      <div className="container" style={styles.layout} id="analysis-content-area">

        {/* Sidebar */}
        <aside style={styles.sidebar}>
          <div className="card" style={{ padding: '12px', position: 'sticky', top: '88px' }}>
            <p className="section-label" style={{ padding: '8px 12px 12px' }}>Sections</p>
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'history') {
                    navigate('/history');
                  } else {
                    setActiveSection(item.id);
                  }
                }}
                style={{
                  ...styles.navBtn,
                  ...(activeSection === item.id ? styles.navBtnActive : {}),
                }}
              >
                <span style={{ color: activeSection === item.id ? 'var(--indigo)' : 'var(--text-muted)' }}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main style={styles.main}>

          {/* ── OVERVIEW ─────────────────────────── */}
          {activeSection === 'overview' && (
            <div style={styles.section}>

              {/* Summary */}
              <div className="card" style={styles.summaryCard}>
                <div style={styles.cardHeader}>
                  <div style={{ ...styles.iconBox, background: 'var(--sky-soft)', color: 'var(--sky)' }}>
                    <Award size={18} />
                  </div>
                  <h2 style={styles.cardTitle}>Professional Profile Summary</h2>
                </div>
                <div className="divider" />
                <div>{renderFormattedText(resumeData.summary)}</div>
              </div>

              {/* 2-col grid */}
              <div style={styles.grid2}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <ATSBreakdownCard resumeText={rawResumeText} initialScore={resumeData.atsScore} />

                  {/* Skill Radar */}
                  <div className="card" style={{ padding: '28px' }}>
                    <div style={styles.cardHeader}>
                      <div style={{ ...styles.iconBox, background: 'var(--violet-soft)', color: 'var(--violet)' }}>
                        <TrendingUp size={18} />
                      </div>
                      <h2 style={styles.cardTitle}>Skill Radar</h2>
                    </div>
                    <div className="divider" />
                    <div style={{ height: '260px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={resumeData.skillCategories}>
                          <PolarGrid stroke="var(--border)" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                          <Radar name="Skills" dataKey="score" stroke="var(--indigo)" fill="var(--indigo)" fillOpacity={0.15} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                <div className="card" style={{ padding: '28px', alignSelf: 'start' }}>
                  <div style={styles.cardHeader}>
                    <div style={{ ...styles.iconBox, background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
                      <Award size={18} />
                    </div>
                    <h2 style={styles.cardTitle}>Extracted Skills</h2>
                  </div>
                  <div className="divider" />

                  <div style={{ marginBottom: '24px' }}>
                    <p className="section-label" style={{ marginBottom: '12px' }}>Technical Skills</p>
                    <div style={styles.tagCloud}>
                      {resumeData.skills?.technical?.map((skill, i) => (
                        <span key={i} className="chip chip-indigo">{skill}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="section-label" style={{ marginBottom: '12px' }}>Soft Skills</p>
                    <div style={styles.tagCloud}>
                      {resumeData.skills?.soft?.map((skill, i) => (
                        <span key={i} className="chip chip-violet">{skill}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── CAREER PLANNER ───────────────────── */}
          {activeSection === 'career' && (
            <div style={styles.section}>

              {/* Role Suggestions */}
              <div className="card" style={{ padding: '28px', marginBottom: '24px' }}>
                <div style={styles.cardHeader}>
                  <div style={{ ...styles.iconBox, background: 'var(--amber-soft)', color: 'var(--amber)' }}>
                    <Briefcase size={18} />
                  </div>
                  <h2 style={styles.cardTitle}>Suggested Roles</h2>
                </div>
                <div className="divider" />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '12px' }}>
                  {resumeData.roleSuggestions?.map((role, i) => (
                    <div key={i} style={styles.roleCard}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{role.title}</span>
                      <span className="badge badge-emerald">{role.matchPercentage}% Match</span>
                    </div>
                  ))}
                </div>

                {resumeData.gapAnalysis?.length > 0 && (
                  <div style={{ marginTop: '28px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                      <AlertTriangle size={16} color="var(--danger)" />
                      <p className="section-label" style={{ color: 'var(--danger)' }}>Skill Gaps for "{resumeData.gapAnalysis[0].role}"</p>
                    </div>
                    <div style={styles.tagCloud}>
                      {resumeData.gapAnalysis[0].missingSkills?.map((skill, i) => (
                        <span key={i} className="chip chip-rose">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <SalaryInsightsCard roles={resumeData.roleSuggestions?.slice(0, 3).map(r => r.title) || []} />

              {/* Roadmap CTA */}
              <div style={styles.roadmapBanner}>
                <div style={styles.roadmapIcon}>
                  <Map size={28} color="white" />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ color: 'white', marginBottom: '6px', fontWeight: 700 }}>Generate Your Career Roadmap</h3>
                  <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem' }}>
                    A personalized, step-by-step learning path to master missing skills and reach your target role.
                  </p>
                </div>
                <button
                  className="btn btn-lg"
                  style={{ background: 'white', color: 'var(--indigo)', fontWeight: 700, flexShrink: 0 }}
                  onClick={() => navigate('/roadmap')}
                >
                  View Roadmap
                </button>
              </div>
            </div>
          )}

          {/* ── TAILORING ────────────────────────── */}
          {activeSection === 'tailoring' && (
            <div style={styles.section}>
              <ResumeOptimizerPanel resumeText={rawResumeText} />
              <JDMatcherPanel resumeText={rawResumeText} />
            </div>
          )}

          {/* ── JOB MATCHES ──────────────────────── */}
          {activeSection === 'jobs' && (
            <div style={styles.section}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Recommended Job Openings</h2>
                {isMatchingJobs && <Loader2 size={18} className="animate-spin" color="var(--indigo)" />}
              </div>

              {isMatchingJobs ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 40px', gap: '16px' }}>
                  <Loader2 size={40} className="animate-spin" color="var(--indigo)" />
                  <p style={{ color: 'var(--text-secondary)' }}>Matching your profile with live job listings...</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                  {jobMatches?.map((job) => (
                    <div key={job.id} className="card card-hover" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <div style={{ flex: 1, minWidth: 0, paddingRight: '12px' }}>
                          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '4px' }}>{job.title}</h3>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{job.company} · {job.location}</p>
                        </div>
                        {job.matchPercentage && (
                          <span className="badge badge-emerald" style={{ flexShrink: 0 }}>
                            {job.matchPercentage}%
                          </span>
                        )}
                      </div>

                      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '16px', fontWeight: 500 }}>
                        💰 {job.salary}
                      </p>

                      <div style={{ marginBottom: '20px' }}>
                        <p className="section-label" style={{ marginBottom: '8px' }}>Required Skills</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {job.requiredSkills.slice(0, 5).map((skill, i) => (
                            <span key={i} className="chip chip-indigo" style={{ fontSize: '0.78rem' }}>{skill}</span>
                          ))}
                          {job.requiredSkills.length > 5 && (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', alignSelf: 'center' }}>
                              +{job.requiredSkills.length - 5}
                            </span>
                          )}
                        </div>
                      </div>

                      <button className="btn btn-primary btn-sm" style={{ marginTop: 'auto', justifyContent: 'center' }}>
                        Apply Now <ExternalLink size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── AI CHAT ASSISTANT ────────────────── */}
          {activeSection === 'chat' && (
            <div style={{ ...styles.section, height: '650px', maxWidth: '700px', width: '100%', margin: '0 auto' }}>
              <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
                <ChatAssistant />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const styles = {
  layout: {
    display: 'grid',
    gridTemplateColumns: '320px 1fr',
    gap: '40px',
    paddingTop: '32px',
    paddingBottom: '80px',
    alignItems: 'start',
    maxWidth: 1400,
  },
  sidebar: { minWidth: 0 },
  navBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 18px',
    background: 'transparent',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-secondary)',
    fontSize: '1.05rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    textAlign: 'left',
    fontFamily: 'var(--font-body)',
  },
  navBtnActive: {
    background: 'var(--indigo-soft)',
    color: 'var(--indigo)',
    fontWeight: 600,
  },
  main: { minWidth: 0 },
  section: { display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp 0.35s ease forwards' },
  summaryCard: { padding: '28px' },
  cardHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  iconBox: {
    width: 36, height: 36,
    borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  cardTitle: { fontSize: '1.1rem', fontWeight: 700 },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' },
  tagCloud: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  roleCard: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '14px 16px',
    background: 'var(--bg-secondary)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
  },
  roadmapBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    padding: '28px 32px',
    borderRadius: 'var(--radius-xl)',
    background: 'linear-gradient(135deg, var(--indigo-dark), var(--violet))',
    flexWrap: 'wrap',
  },
  roadmapIcon: {
    width: 56, height: 56,
    borderRadius: 16,
    background: 'rgba(255,255,255,0.15)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
};

export default AnalysisPage;
