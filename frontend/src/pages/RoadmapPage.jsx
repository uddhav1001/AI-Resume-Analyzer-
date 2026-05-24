import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResume } from '../context/ResumeContext';
import { generateRoadmap } from '../services/api';
import { Map, Loader2, ArrowLeft, Target, BookOpen, Code, Video, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const ResourceIcon = ({ type }) => {
  switch (type) {
    case 'course': return <Video size={16} color="var(--accent-purple)" />;
    case 'project': return <Code size={16} color="var(--accent-pink)" />;
    case 'practice': return <Target size={16} color="var(--success)" />;
    default: return <BookOpen size={16} color="var(--accent-cyan)" />;
  }
};

const RoadmapPage = () => {
  const { resumeData, rawResumeText } = useResume();
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!resumeData || !rawResumeText) {
      navigate('/upload');
      return;
    }

    const fetchRoadmap = async () => {
      try {
        const topRole = resumeData.roleSuggestions?.[0]?.title;
        if (!topRole) throw new Error("No target role found");
        
        const res = await generateRoadmap(rawResumeText, topRole);
        setRoadmap(res.data);
      } catch (err) {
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
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 size={48} className="animate-spin" color="var(--accent-purple)" style={{ marginBottom: '20px' }} />
        <h2 style={{ marginBottom: '8px' }}>Generating Your Career Roadmap</h2>
        <p style={{ color: 'var(--text-secondary)' }}>AI is mapping out your journey step-by-step...</p>
        <style>{`.animate-spin { animation: spin 1s linear infinite; }`}</style>
      </div>
    );
  }

  if (!roadmap) return null;

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '80px' }}>
      <button onClick={() => navigate('/analysis')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '32px', fontSize: '1rem' }}>
        <ArrowLeft size={18} /> Back to Analysis
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
        <div style={{ background: 'rgba(124,58,237,0.1)', padding: '16px', borderRadius: '16px' }}>
          <Map size={32} color="var(--accent-purple)" />
        </div>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '4px' }} className="text-gradient">Career Roadmap</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
            Your personalized path to becoming a <strong style={{ color: 'var(--text-primary)' }}>{roadmap.targetRole}</strong>
          </p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px', marginBottom: '40px', display: 'flex', gap: '24px', background: 'rgba(255,255,255,0.02)' }}>
        <div style={{ flex: 1 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Current Level</p>
          <p style={{ fontSize: '1.2rem', fontWeight: 600, textTransform: 'capitalize' }}>{roadmap.currentLevel}</p>
        </div>
        <div style={{ width: '1px', background: 'var(--glass-border)' }} />
        <div style={{ flex: 1 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Estimated Timeline</p>
          <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>{roadmap.estimatedTimeline}</p>
        </div>
        <div style={{ width: '1px', background: 'var(--glass-border)' }} />
        <div style={{ flex: 2 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Target Salary Expectation</p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <span style={{ fontSize: '0.9rem' }}><span style={{ color: 'var(--text-muted)' }}>Entry:</span> {roadmap.salaryExpectation?.entry}</span>
            <span style={{ fontSize: '0.9rem' }}><span style={{ color: 'var(--text-muted)' }}>Mid:</span> {roadmap.salaryExpectation?.mid}</span>
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', paddingLeft: '32px' }}>
        {/* Timeline Line */}
        <div style={{ position: 'absolute', left: '0', top: '0', bottom: '0', width: '4px', background: 'linear-gradient(to bottom, var(--accent-purple), var(--accent-cyan))', borderRadius: '4px' }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          {roadmap.phases.map((phase, idx) => (
            <div key={idx} style={{ position: 'relative' }}>
              {/* Timeline Dot */}
              <div style={{ position: 'absolute', left: '-42px', top: '24px', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg-primary)', border: '4px solid var(--accent-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
                <span style={{ color: 'white', fontSize: '0.75rem', fontWeight: 800 }}>{phase.phase}</span>
              </div>

              <div className="glass-panel glass-panel-hover" style={{ padding: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                  <div>
                    <span style={{ color: 'var(--accent-purple-light)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>{phase.duration}</span>
                    <h2 style={{ fontSize: '1.5rem', marginTop: '4px' }}>{phase.title}</h2>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
                  <div>
                    <h4 style={{ color: 'var(--text-secondary)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Target size={16} color="var(--accent-pink)" /> Key Goals
                    </h4>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {phase.goals.map((g, i) => (
                        <li key={i} style={{ fontSize: '0.95rem', color: 'var(--text-primary)', display: 'flex', gap: '10px' }}>
                          <span style={{ color: 'var(--accent-pink)' }}>•</span> {g}
                        </li>
                      ))}
                    </ul>

                    <h4 style={{ color: 'var(--text-secondary)', marginTop: '24px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <BookOpen size={16} color="var(--accent-cyan)" /> Skills to Master
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {phase.skills.map(s => (
                        <span key={s} style={{ background: 'rgba(6,182,212,0.1)', color: 'var(--accent-cyan)', border: '1px solid rgba(6,182,212,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem' }}>{s}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 style={{ color: 'var(--text-secondary)', marginBottom: '12px' }}>Recommended Resources</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {phase.resources.map((r, i) => (
                        <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '8px', borderRadius: '8px' }}>
                            <ResourceIcon type={r.type} />
                          </div>
                          <div>
                            <p style={{ fontSize: '0.95rem', fontWeight: 500 }}>{r.name}</p>
                            {r.platform && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{r.platform}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px dashed var(--glass-border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle size={18} color="var(--success)" />
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}><strong>Milestone:</strong> {phase.milestone}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RoadmapPage;
