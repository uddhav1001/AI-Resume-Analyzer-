import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useResume } from '../context/ResumeContext';
import { History, Clock, FileText, Target, Trash2, ArrowRight, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const HistoryPage = () => {
  const { resumeHistory, clearHistory, restoreFromHistory } = useResume();
  const navigate = useNavigate();

  const handleRestore = (entry) => {
    restoreFromHistory(entry);
    navigate('/analysis');
    toast.success('Loaded past analysis');
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return { bg: 'var(--emerald-soft)', color: 'var(--emerald)', label: 'Excellent' };
    if (score >= 60) return { bg: 'var(--amber-soft)', color: 'var(--amber)', label: 'Good' };
    return { bg: 'var(--rose-soft)', color: 'var(--danger)', label: 'Needs Work' };
  };

  return (
    <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)', padding: '20px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <p className="section-label" style={{ marginBottom: 4 }}>Your History</p>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <History size={24} color="var(--indigo)" />
              Analysis History
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {resumeHistory.length > 0 && (
              <button
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--danger)', border: '1px solid #fecdd3' }}
                onClick={() => {
                  if (window.confirm('Clear all analysis history?')) {
                    clearHistory();
                    toast.success('History cleared');
                  }
                }}
              >
                <Trash2 size={15} /> Clear History
              </button>
            )}
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/upload')}>
              <Plus size={15} /> New Analysis
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '36px', paddingBottom: '80px' }}>
        {resumeHistory.length === 0 ? (
          <div className="card" style={{ padding: '80px 24px', textAlign: 'center', maxWidth: 480, margin: '0 auto' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'var(--indigo-soft)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px auto',
            }}>
              <Clock size={32} color="var(--indigo)" />
            </div>
            <h2 style={{ marginBottom: '10px', fontSize: '1.4rem' }}>No History Yet</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', lineHeight: 1.6 }}>
              Upload and analyze your first resume to start building your history.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/upload')}>
              Analyze My Resume
            </button>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>
              {resumeHistory.length} analysis{resumeHistory.length !== 1 ? 'es' : ''} saved
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
              {resumeHistory.map((entry) => {
                const badge = getScoreBadge(entry.atsScore);
                return (
                  <div key={entry.id} className="card card-hover" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
                    {/* File Name + Date */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--indigo-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <FileText size={18} color="var(--indigo)" />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <p style={{ fontWeight: 600, fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {entry.fileName}
                          </p>
                          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            {new Date(entry.analyzedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="divider" />

                    {/* Score + Role */}
                    <div style={{ display: 'flex', gap: '12px', margin: '16px 0' }}>
                      <div style={{ flex: 1, textAlign: 'center', padding: '14px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>ATS Score</p>
                        <p style={{ fontSize: '2rem', fontWeight: 800, color: badge.color, lineHeight: 1, fontFamily: 'var(--font-heading)' }}>{entry.atsScore}</p>
                        <span style={{ fontSize: '0.72rem', fontWeight: 600, color: badge.color, background: badge.bg, padding: '2px 8px', borderRadius: 100, display: 'inline-block', marginTop: '6px' }}>
                          {badge.label}
                        </span>
                      </div>
                      <div style={{ flex: 1.5, padding: '14px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Target size={11} /> Top Role
                        </p>
                        <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--indigo)', lineHeight: 1.3 }}>{entry.topRole || 'N/A'}</p>
                      </div>
                    </div>

                    {/* Skills */}
                    {entry.skills?.length > 0 && (
                      <div style={{ marginBottom: '20px' }}>
                        <p className="section-label" style={{ marginBottom: '8px' }}>Top Skills</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {entry.skills.slice(0, 6).map(skill => (
                            <span key={skill} className="chip chip-indigo" style={{ fontSize: '0.75rem' }}>{skill}</span>
                          ))}
                          {entry.skills.length > 6 && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', alignSelf: 'center' }}>
                              +{entry.skills.length - 6}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <button
                      className="btn btn-outline btn-sm"
                      style={{ marginTop: 'auto', justifyContent: 'center', width: '100%' }}
                      onClick={() => handleRestore(entry)}
                    >
                      View Full Analysis <ArrowRight size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
