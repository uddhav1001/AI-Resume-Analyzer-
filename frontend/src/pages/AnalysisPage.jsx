import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResume } from '../context/ResumeContext';
import { getLiveJobs } from '../services/api';
import { 
  Target, Briefcase, AlertTriangle, Award, ExternalLink, Loader2, Map, LayoutDashboard, Wrench, Search
} from 'lucide-react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer 
} from 'recharts';

import ATSBreakdownCard from '../components/ATSBreakdownCard';
import JDMatcherPanel from '../components/JDMatcherPanel';
import PDFExportButton from '../components/PDFExportButton';
import ResumeOptimizerPanel from '../components/ResumeOptimizerPanel';
import SalaryInsightsCard from '../components/SalaryInsightsCard';

const AnalysisPage = () => {
  const navigate = useNavigate();
  const { resumeData, rawResumeText, jobMatches, setJobMatches } = useResume();
  const [isMatchingJobs, setIsMatchingJobs] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    if (!resumeData) {
      navigate('/upload');
      return;
    }

    const fetchJobs = async () => {
      setIsMatchingJobs(true);
      try {
        const topRole = resumeData.roleSuggestions?.[0]?.title || '';
        const allSkills = [...(resumeData.skills?.technical || []), ...(resumeData.skills?.soft || [])];
        
        // Use live jobs API (returns mock data fallback natively)
        const result = await getLiveJobs(allSkills, '', topRole);
        setJobMatches(result.data);
      } catch (error) {
        console.error("Job matching failed:", error);
      } finally {
        setIsMatchingJobs(false);
      }
    };

    if (!jobMatches) {
      fetchJobs();
    }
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
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={partIdx} style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (isBullet) {
        return <li key={lineIdx} style={{ marginLeft: '20px', marginBottom: '8px', color: 'var(--text-secondary)' }}>{content}</li>;
      }
      return <p key={lineIdx} style={{ marginBottom: '12px', color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: '1.75' }}>{content}</p>;
    });
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
    { id: 'career', label: 'Career Planner', icon: <Map size={18} /> },
    { id: 'tailoring', label: 'Resume Tailoring', icon: <Wrench size={18} /> },
    { id: 'jobs', label: 'Job Matches', icon: <Search size={18} /> },
  ];

  return (
    <div className="container" style={styles.container}>
      {/* Header Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <h1 style={{ marginBottom: '8px', fontSize: '2.5rem', fontWeight: 800 }} className="text-gradient">Analysis Report</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>AI-powered insights & career recommendations</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-outline" onClick={() => navigate('/editor')}>
            Edit Resume
          </button>
          <PDFExportButton targetId="analysis-content-area" />
        </div>
      </div>

      <div style={styles.dashboardLayout}>
        {/* Sidebar Navigation */}
        <div style={styles.sidebar}>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              style={{
                ...styles.navButton,
                ...(activeSection === item.id ? styles.navButtonActive : {})
              }}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div id="analysis-content-area" style={styles.contentArea}>
          
          {/* OVERVIEW SECTION */}
          {activeSection === 'overview' && (
            <div style={{ animation: 'fadeIn 0.5s ease' }}>
              <div className="glass-panel" style={styles.summaryCard}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-heading)', letterSpacing: '0.5px' }}>
                  Professional Profile Summary
                </h3>
                <div style={{ margin: 0 }}>{renderFormattedText(resumeData.summary)}</div>
              </div>

              <div style={styles.grid2Col}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                  <ATSBreakdownCard resumeText={rawResumeText} initialScore={resumeData.atsScore} />
                  
                  <div className="glass-panel" style={styles.card}>
                    <div style={styles.cardHeader}>
                      <Radar color="var(--accent-purple)" />
                      <h2 style={styles.cardTitle}>Skill Breakdown</h2>
                    </div>
                    <div style={{ height: '300px', width: '100%' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={resumeData.skillCategories}>
                          <PolarGrid stroke="var(--glass-border)" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                          <Radar name="Skills" dataKey="score" stroke="var(--accent-purple)" fill="var(--accent-purple)" fillOpacity={0.5} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                  <div className="glass-panel" style={styles.card}>
                    <div style={styles.cardHeader}>
                      <Award color="var(--accent-pink)" />
                      <h2 style={styles.cardTitle}>Extracted Skills</h2>
                    </div>
                    <div style={{ marginBottom: '24px' }}>
                      <h4 style={{ marginBottom: '12px', color: 'var(--text-secondary)' }}>Technical Skills</h4>
                      <div style={styles.tagCloud}>
                        {resumeData.skills?.technical?.map((skill, i) => <span key={i} style={styles.techTag}>{skill}</span>)}
                      </div>
                    </div>
                    <div>
                      <h4 style={{ marginBottom: '12px', color: 'var(--text-secondary)' }}>Soft Skills</h4>
                      <div style={styles.tagCloud}>
                        {resumeData.skills?.soft?.map((skill, i) => <span key={i} style={styles.softTag}>{skill}</span>)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CAREER PLANNER SECTION */}
          {activeSection === 'career' && (
            <div style={{ animation: 'fadeIn 0.5s ease', display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <div className="glass-panel" style={styles.card}>
                <div style={styles.cardHeader}>
                  <Briefcase color="var(--warning)" />
                  <h2 style={styles.cardTitle}>Career Insights</h2>
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ marginBottom: '12px', color: 'var(--text-secondary)' }}>Suggested Roles</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
                    {resumeData.roleSuggestions?.map((role, i) => (
                      <div key={i} style={styles.roleItem}>
                        <span>{role.title}</span>
                        <span style={{ color: 'var(--accent-cyan)' }}>{role.matchPercentage}% Match</span>
                      </div>
                    ))}
                  </div>
                </div>
                {resumeData.gapAnalysis?.length > 0 && (
                  <div>
                    <h4 style={{ marginBottom: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <AlertTriangle size={16} color="var(--danger)" /> Skill Gaps Identified
                    </h4>
                    <div style={styles.gapBox}>
                      <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>For: <strong>{resumeData.gapAnalysis[0].role}</strong></p>
                      <div style={styles.tagCloud}>
                        {resumeData.gapAnalysis[0].missingSkills?.map((skill, i) => <span key={i} style={styles.missingTag}>{skill}</span>)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <SalaryInsightsCard roles={resumeData.roleSuggestions?.slice(0, 3).map(r => r.title) || []} />

              <div style={{ padding: '40px', background: 'rgba(124, 58, 237, 0.05)', borderRadius: '16px', border: '1px solid rgba(124, 58, 237, 0.2)', textAlign: 'center' }}>
                <Map size={48} color="var(--accent-purple)" style={{ marginBottom: '16px' }} />
                <h2 style={{ marginBottom: '12px' }}>Generate Your Career Roadmap</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', maxWidth: '600px', margin: '0 auto 24px' }}>
                  Get a personalized, step-by-step learning path to help you master missing skills and land your target role.
                </p>
                <button className="btn btn-primary" onClick={() => navigate('/roadmap')}>
                  View Career Roadmap
                </button>
              </div>
            </div>
          )}

          {/* RESUME TAILORING SECTION */}
          {activeSection === 'tailoring' && (
            <div style={{ animation: 'fadeIn 0.5s ease', display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <ResumeOptimizerPanel resumeText={rawResumeText} />
              <JDMatcherPanel resumeText={rawResumeText} />
            </div>
          )}

          {/* JOB MATCHES SECTION */}
          {activeSection === 'jobs' && (
            <div style={{ animation: 'fadeIn 0.5s ease' }}>
              <h2 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Target color="var(--accent-cyan)" /> Recommended Job Openings
              </h2>
              {isMatchingJobs ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
                  <Loader2 size={32} className="animate-spin" color="var(--accent-purple)" />
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
                  {jobMatches?.map((job) => (
                    <div key={job.id} className="glass-panel glass-panel-hover" style={styles.jobCard}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                        <div>
                          <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{job.title}</h3>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{job.company} • {job.location}</p>
                        </div>
                        {job.matchPercentage && (
                          <div style={{ background: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent-cyan)', padding: '4px 12px', borderRadius: '20px', fontWeight: 600, fontSize: '0.9rem' }}>
                            {job.matchPercentage}% Match
                          </div>
                        )}
                      </div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>Salary: {job.salary}</p>
                      <div style={{ marginBottom: '24px' }}>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Required Skills:</p>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {job.requiredSkills.slice(0, 4).map((skill, i) => (
                            <span key={i} style={{ fontSize: '0.8rem', padding: '2px 8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>{skill}</span>
                          ))}
                          {job.requiredSkills.length > 4 && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>+{job.requiredSkills.length - 4}</span>}
                        </div>
                      </div>
                      <button className="btn btn-primary" style={{ width: '100%', padding: '10px' }}>Apply Now <ExternalLink size={16} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
      <style>{`
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
    </div>
  );
};

const styles = {
  container: { paddingTop: '40px', paddingBottom: '80px', maxWidth: '1400px' },
  dashboardLayout: {
    display: 'grid',
    gridTemplateColumns: '240px 1fr',
    gap: '40px',
    alignItems: 'start'
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    position: 'sticky',
    top: '100px'
  },
  navButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 16px',
    background: 'transparent',
    border: 'none',
    borderRadius: '12px',
    color: 'var(--text-secondary)',
    fontSize: '1rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
    textAlign: 'left'
  },
  navButtonActive: {
    background: 'rgba(124, 58, 237, 0.1)',
    color: 'var(--accent-purple-light)',
    borderLeft: '4px solid var(--accent-purple)',
    borderRadius: '0 12px 12px 0'
  },
  contentArea: {
    minWidth: 0, // prevents overflow in flex/grid children
  },
  summaryCard: { padding: '24px 32px', borderRadius: '16px', borderLeft: '4px solid var(--accent-cyan)', marginBottom: '32px', background: 'rgba(255, 255, 255, 0.02)' },
  grid2Col: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' },
  card: { padding: '32px' },
  cardHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px' },
  cardTitle: { fontSize: '1.3rem' },
  tagCloud: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  techTag: { background: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent-cyan)', border: '1px solid rgba(6, 182, 212, 0.2)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.9rem' },
  softTag: { background: 'rgba(124, 58, 237, 0.1)', color: '#a78bfa', border: '1px solid rgba(124, 58, 237, 0.2)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.9rem' },
  missingTag: { background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.9rem' },
  roleItem: { display: 'flex', justifyContent: 'space-between', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', borderLeft: '4px solid var(--accent-purple)' },
  gapBox: { padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed rgba(239, 68, 68, 0.3)' },
  jobCard: { padding: '24px', display: 'flex', flexDirection: 'column' }
};

export default AnalysisPage;
