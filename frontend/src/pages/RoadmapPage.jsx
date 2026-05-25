import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResume } from '../context/ResumeContext';
import { generateRoadmap } from '../services/api';
import { Map, Loader2, ArrowLeft, Target, BookOpen, Code, Video, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const typeConfig = {
  course:   { icon: <Video size={16} />,    color: 'var(--indigo)',  bg: 'var(--indigo-soft)'  },
  project:  { icon: <Code size={16} />,     color: 'var(--violet)',  bg: 'var(--violet-soft)'  },
  practice: { icon: <Target size={16} />,   color: 'var(--emerald)', bg: 'var(--emerald-soft)' },
  default:  { icon: <BookOpen size={16} />, color: 'var(--sky)',     bg: 'var(--sky-soft)'     },
};

const ResourceIcon = ({ type }) => {
  const cfg = typeConfig[type] || typeConfig.default;
  return (
    <div style={{ width: 34, height: 34, borderRadius: 8, background: cfg.bg, color: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {cfg.icon}
    </div>
  );
};

const phaseColors = ['var(--indigo)', 'var(--violet)', 'var(--emerald)', 'var(--sky)'];

const RoadmapPage = () => {
  const { resumeData, rawResumeText } = useResume();
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!resumeData || !rawResumeText) { navigate('/upload'); return; }
    const fetchRoadmap = async () => {
      try {
        const topRole = resumeData.roleSuggestions?.[0]?.title;
        if (!topRole) throw new Error('No target role found');
        const res = await generateRoadmap(rawResumeText, topRole);
        setRoadmap(res.data);
      } catch {
        toast.error('Failed to generate roadmap');
        navigate('/analysis');
      } finally {
        setIsLoading(false);
      }
    };
    fetchRoadmap();
  }, [resumeData, rawResumeText, navigate]);

  if (isLoading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px', background: 'var(--bg-secondary)' }}>
        <div style={{ width: 72, height: 72, borderRadius: 20, background: 'var(--indigo-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Map size={32} color="var(--indigo)" />
        </div>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: '8px' }}>Building Your Career Roadmap</h2>
          <p style={{ color: 'var(--text-secondary)' }}>AI is personalizing your step-by-step journey...</p>
        </div>
        <Loader2 size={28} className="animate-spin" color="var(--indigo)" />
      </div>
    );
  }

  if (!roadmap) return null;

  return (
    <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh' }}>
      {/* Page Header */}
      <div style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)', padding: '20px 0' }}>
        <div className="container">
          <button
            onClick={() => navigate('/analysis')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500, marginBottom: '16px', fontFamily: 'var(--font-body)' }}
          >
            <ArrowLeft size={16} /> Back to Analysis
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, var(--indigo), var(--violet))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Map size={24} color="white" />
            </div>
            <div>
              <p className="section-label" style={{ marginBottom: 2 }}>Personalized Path</p>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
                Career Roadmap — <span className="text-gradient">{roadmap.targetRole}</span>
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '32px', paddingBottom: '80px' }}>
        {/* Stats Bar */}
        <div className="card" style={{ display: 'flex', gap: '0', marginBottom: '36px', overflow: 'hidden' }}>
          {[
            { label: 'Current Level', value: roadmap.currentLevel, cap: true },
            { label: 'Timeline', value: roadmap.estimatedTimeline },
            { label: 'Entry Salary', value: roadmap.salaryExpectation?.entry },
            { label: 'Mid Salary', value: roadmap.salaryExpectation?.mid },
          ].map((stat, i, arr) => (
            <div key={i} style={{
              flex: 1, padding: '20px 24px',
              borderRight: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
              textAlign: 'center',
            }}>
              <p className="section-label" style={{ marginBottom: '6px' }}>{stat.label}</p>
              <p style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', textTransform: stat.cap ? 'capitalize' : 'none' }}>
                {stat.value || '—'}
              </p>
            </div>
          ))}
        </div>

        {/* Phase Timeline */}
        <div style={{ position: 'relative', paddingLeft: '36px' }}>
          {/* Vertical Line */}
          <div style={{
            position: 'absolute', left: 12, top: 24, bottom: 24,
            width: 2,
            background: 'linear-gradient(to bottom, var(--indigo), var(--violet), var(--emerald))',
            borderRadius: 2,
          }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {roadmap.phases.map((phase, idx) => {
              const color = phaseColors[idx % phaseColors.length];
              return (
                <div key={idx} style={{ position: 'relative' }}>
                  {/* Dot */}
                  <div style={{
                    position: 'absolute', left: -42, top: 28,
                    width: 26, height: 26, borderRadius: '50%',
                    background: 'white',
                    border: `3px solid ${color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: `0 0 0 4px ${color}22`,
                    zIndex: 2,
                  }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, color, fontFamily: 'var(--font-heading)' }}>{phase.phase}</span>
                  </div>

                  <div className="card" style={{ padding: '28px' }}>
                    {/* Phase Header */}
                    <div style={{ marginBottom: '24px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px', display: 'block' }}>
                        Phase {phase.phase} · {phase.duration}
                      </span>
                      <h2 style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '-0.3px' }}>{phase.title}</h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px' }}>
                      {/* Goals + Skills */}
                      <div>
                        <p className="section-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                          <Target size={12} /> Key Goals
                        </p>
                        <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {phase.goals.map((g, i) => (
                            <li key={i} style={{ display: 'flex', gap: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                              <span style={{ color, fontWeight: 700, marginTop: 1 }}>→</span>
                              {g}
                            </li>
                          ))}
                        </ul>

                        <p className="section-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                          <BookOpen size={12} /> Skills to Master
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {phase.skills.map(s => (
                            <span key={s} className="chip chip-indigo" style={{ fontSize: '0.8rem' }}>{s}</span>
                          ))}
                        </div>
                      </div>

                      {/* Resources */}
                      <div>
                        <p className="section-label" style={{ marginBottom: '12px' }}>Recommended Resources</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {phase.resources.map((r, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                              <ResourceIcon type={r.type} />
                              <div>
                                <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{r.name}</p>
                                {r.platform && <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{r.platform}</p>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Milestone */}
                    <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px dashed var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <CheckCircle size={17} color="var(--emerald)" />
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        <strong style={{ color: 'var(--text-primary)' }}>Milestone:</strong> {phase.milestone}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoadmapPage;
