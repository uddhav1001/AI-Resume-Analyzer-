import React, { useState } from 'react';
import { FileSearch, Loader2, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { matchJobDescription } from '../services/api';
import toast from 'react-hot-toast';

const JDMatcherPanel = ({ resumeText }) => {
  const [jd, setJd] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleMatch = async () => {
    if (!jd.trim()) { toast.error('Please paste a job description'); return; }
    if (!resumeText) { toast.error('No resume text available'); return; }
    setIsLoading(true);
    try {
      const res = await matchJobDescription(resumeText, jd);
      setResult(res.data);
    } catch {
      toast.error('JD matching failed. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const matchColor = (score) => {
    if (score >= 75) return 'var(--success)';
    if (score >= 50) return 'var(--warning)';
    return 'var(--danger)';
  };

  return (
    <div className="glass-panel" style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px' }}>
        <FileSearch color="var(--accent-purple)" />
        <div>
          <h2 style={{ fontSize: '1.3rem' }}>Job Description Matcher</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>Paste any JD to see how well your resume fits</p>
        </div>
      </div>

      {!result ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <textarea
            value={jd}
            onChange={e => setJd(e.target.value)}
            placeholder="Paste the full job description here..."
            rows={8}
            style={{
              width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)',
              borderRadius: '12px', padding: '16px', color: 'var(--text-primary)', fontSize: '0.9rem',
              fontFamily: 'var(--font-body)', resize: 'vertical', outline: 'none', lineHeight: '1.6',
              transition: 'border-color 0.2s'
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent-purple)'}
            onBlur={e => e.target.style.borderColor = 'var(--glass-border)'}
          />
          <button className="btn btn-primary" onClick={handleMatch} disabled={isLoading || !jd.trim()}>
            {isLoading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing Match...</> : '🎯 Match My Resume'}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.5s ease' }}>
          {/* Overall Match Score */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '14px', border: `1px solid ${matchColor(result.overallMatch)}30` }}>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Overall Match</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800, color: matchColor(result.overallMatch), fontFamily: 'var(--font-heading)' }}>{result.overallMatch}%</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Keyword Match</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>{result.keywordAnalysis?.matchRate}%</p>
            </div>
          </div>

          {/* Section Scores */}
          <div>
            <p style={{ fontWeight: 600, marginBottom: '12px', color: 'var(--text-secondary)' }}>Section Analysis</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {result.sectionScores?.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                  <span style={{ flex: 1, fontSize: '0.9rem' }}>{s.section}</span>
                  <div style={{ width: '100px', height: '5px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px' }}>
                    <div style={{ width: `${s.score}%`, height: '100%', borderRadius: '3px', background: matchColor(s.score) }} />
                  </div>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: matchColor(s.score), minWidth: '34px', textAlign: 'right' }}>{s.score}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Keyword Analysis */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ padding: '16px', background: 'rgba(16,185,129,0.05)', borderRadius: '12px', border: '1px solid rgba(16,185,129,0.15)' }}>
              <p style={{ color: 'var(--success)', fontWeight: 600, marginBottom: '10px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle size={14} /> Matched Keywords
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {result.keywordAnalysis?.matched?.slice(0, 10).map((k, i) => (
                  <span key={i} style={{ background: 'rgba(16,185,129,0.1)', color: '#6ee7b7', padding: '3px 9px', borderRadius: '6px', fontSize: '0.8rem' }}>{k}</span>
                ))}
              </div>
            </div>
            <div style={{ padding: '16px', background: 'rgba(239,68,68,0.05)', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.15)' }}>
              <p style={{ color: 'var(--danger)', fontWeight: 600, marginBottom: '10px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <XCircle size={14} /> Missing Keywords
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {result.keywordAnalysis?.missing?.slice(0, 10).map((k, i) => (
                  <span key={i} style={{ background: 'rgba(239,68,68,0.1)', color: '#fca5a5', padding: '3px 9px', borderRadius: '6px', fontSize: '0.8rem' }}>{k}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Tailoring Tips */}
          {result.tailoringTips?.length > 0 && (
            <div style={{ padding: '16px', background: 'rgba(245,158,11,0.05)', borderRadius: '12px', border: '1px solid rgba(245,158,11,0.15)' }}>
              <p style={{ color: 'var(--warning)', fontWeight: 600, marginBottom: '10px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertCircle size={14} /> Tailoring Tips
              </p>
              {result.tailoringTips.map((tip, i) => (
                <p key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '6px' }}>• {tip}</p>
              ))}
            </div>
          )}

          {/* Verdict */}
          {result.verdict && (
            <div style={{ padding: '16px', background: 'rgba(124,58,237,0.05)', borderRadius: '12px', border: '1px solid rgba(124,58,237,0.2)' }}>
              <p style={{ color: 'var(--accent-purple-light)', fontSize: '0.9rem', lineHeight: '1.7' }}>📋 {result.verdict}</p>
            </div>
          )}

          <button className="btn btn-outline" onClick={() => { setResult(null); setJd(''); }}>
            ← Try Another Job Description
          </button>
        </div>
      )}
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } } @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  );
};

export default JDMatcherPanel;
