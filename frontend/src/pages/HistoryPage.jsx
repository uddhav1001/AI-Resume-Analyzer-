import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useResume } from '../context/ResumeContext';
import { History, Clock, FileText, Target, Trash2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const HistoryPage = () => {
  const { resumeHistory, clearHistory, restoreFromHistory } = useResume();
  const navigate = useNavigate();

  const handleRestore = (entry) => {
    restoreFromHistory(entry);
    navigate('/analysis');
    toast.success('Loaded past analysis');
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--success)';
    if (score >= 60) return 'var(--warning)';
    return 'var(--danger)';
  };

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '80px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '40px' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <History color="var(--accent-cyan)" size={32} /> Analysis History
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Review and compare your past resume analyses</p>
        </div>
        {resumeHistory.length > 0 && (
          <button 
            className="btn btn-outline" 
            style={{ color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.3)', padding: '8px 16px', fontSize: '0.9rem' }}
            onClick={() => {
              if (window.confirm('Are you sure you want to clear your analysis history?')) {
                clearHistory();
                toast.success('History cleared');
              }
            }}
          >
            <Trash2 size={16} /> Clear History
          </button>
        )}
      </div>

      {resumeHistory.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <Clock size={64} color="var(--text-muted)" style={{ opacity: 0.5, marginBottom: '20px' }} />
          <h2 style={{ marginBottom: '12px' }}>No History Yet</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Upload and analyze a resume to build your history.</p>
          <button className="btn btn-primary" onClick={() => navigate('/upload')}>
            Analyze Resume Now
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {resumeHistory.map((entry) => (
            <div key={entry.id} className="glass-panel glass-panel-hover" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={20} color="var(--accent-purple)" />
                  <span style={{ fontWeight: 600, fontSize: '1.05rem' }}>{entry.fileName}</span>
                </div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {new Date(entry.analyzedAt).toLocaleDateString()}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>ATS Score</p>
                  <p style={{ fontSize: '1.8rem', fontWeight: 800, color: getScoreColor(entry.atsScore) }}>{entry.atsScore}</p>
                </div>
                <div style={{ flex: 1.5, background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '10px' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Target size={12} /> Top Role Match
                  </p>
                  <p style={{ fontWeight: 500, fontSize: '0.95rem', color: 'var(--accent-cyan)' }}>{entry.topRole}</p>
                </div>
              </div>

              <div style={{ marginBottom: '24px', flex: 1 }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Top Skills Detected</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {entry.skills.map(skill => (
                    <span key={skill} style={{ fontSize: '0.75rem', padding: '2px 8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <button className="btn btn-outline" style={{ width: '100%', padding: '10px' }} onClick={() => handleRestore(entry)}>
                View Full Analysis <ArrowRight size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
