import React, { useState } from 'react';
import { FileSearch, Loader2, CheckCircle, XCircle, AlertCircle, RotateCcw } from 'lucide-react';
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
    if (score >= 75) return 'var(--emerald)';
    if (score >= 50) return 'var(--warning)';
    return 'var(--danger)';
  };
  const matchBg = (score) => {
    if (score >= 75) return 'var(--emerald-soft)';
    if (score >= 50) return 'var(--amber-soft)';
    return 'var(--rose-soft)';
  };

  return (
    <div className="card" style={{ padding: '28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--sky-soft)', color: 'var(--sky)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FileSearch size={18} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Job Description Matcher</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>See how well your resume fits any job posting</p>
        </div>
      </div>
      <div className="divider" />

      {!result ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingTop: '4px' }}>
          <textarea
            value={jd}
            onChange={e => setJd(e.target.value)}
            placeholder="Paste the full job description here..."
            rows={8}
            style={{
              width: '100%',
              background: 'var(--bg-secondary)',
              border: '1.5px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              fontFamily: 'var(--font-body)',
              resize: 'vertical',
              outline: 'none',
              lineHeight: 1.65,
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
            onFocus={e => { e.target.style.borderColor = 'var(--sky)'; e.target.style.boxShadow = '0 0 0 3px rgba(2,132,199,0.1)'; }}
            onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
          />
          <button
            className="btn btn-primary"
            style={{ justifyContent: 'center' }}
            onClick={handleMatch}
            disabled={isLoading || !jd.trim()}
          >
            {isLoading
              ? <><Loader2 size={16} className="animate-spin" /> Analyzing Match...</>
              : '🎯 Match My Resume'
            }
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingTop: '4px', animation: 'fadeInUp 0.4s ease' }}>

          {/* Score Banner */}
          <div style={{
            display: 'flex', gap: '16px',
            padding: '20px 24px',
            background: matchBg(result.overallMatch),
            borderRadius: 'var(--radius-lg)',
            border: `1.5px solid ${matchColor(result.overallMatch)}44`,
            flexWrap: 'wrap',
          }}>
            <div style={{ flex: 1 }}>
              <p className="section-label" style={{ marginBottom: '6px' }}>Overall Match</p>
              <p style={{ fontSize: '3rem', fontWeight: 800, color: matchColor(result.overallMatch), lineHeight: 1, fontFamily: 'var(--font-heading)' }}>
                {result.overallMatch}%
              </p>
            </div>
            <div style={{ borderLeft: `1.5px solid ${matchColor(result.overallMatch)}33`, paddingLeft: '16px' }}>
              <p className="section-label" style={{ marginBottom: '6px' }}>Keyword Match</p>
              <p style={{ fontSize: '2rem', fontWeight: 800, color: matchColor(result.overallMatch), lineHeight: 1, fontFamily: 'var(--font-heading)' }}>
                {result.keywordAnalysis?.matchRate}%
              </p>
            </div>
          </div>

          {/* Section Scores */}
          {result.sectionScores?.length > 0 && (
            <div>
              <p className="section-label" style={{ marginBottom: '12px' }}>Section Analysis</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {result.sectionScores.map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                    <span style={{ flex: 1, fontSize: '0.9rem', fontWeight: 500 }}>{s.section}</span>
                    <div style={{ width: 100, height: 6, background: 'var(--bg-tertiary)', borderRadius: 100, overflow: 'hidden' }}>
                      <div style={{ width: `${s.score}%`, height: '100%', borderRadius: 100, background: matchColor(s.score), transition: 'width 0.8s ease' }} />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '0.875rem', color: matchColor(s.score), minWidth: 38, textAlign: 'right' }}>{s.score}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Keyword Analysis */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ padding: '16px', background: 'var(--emerald-soft)', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0' }}>
              <p style={{ color: 'var(--emerald)', fontWeight: 700, marginBottom: '10px', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle size={14} /> Matched Keywords
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {result.keywordAnalysis?.matched?.slice(0, 10).map((k, i) => (
                  <span key={i} className="chip chip-emerald" style={{ fontSize: '0.78rem' }}>{k}</span>
                ))}
              </div>
            </div>
            <div style={{ padding: '16px', background: 'var(--rose-soft)', borderRadius: 'var(--radius-md)', border: '1px solid #fecdd3' }}>
              <p style={{ color: 'var(--danger)', fontWeight: 700, marginBottom: '10px', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <XCircle size={14} /> Missing Keywords
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {result.keywordAnalysis?.missing?.slice(0, 10).map((k, i) => (
                  <span key={i} className="chip chip-rose" style={{ fontSize: '0.78rem' }}>{k}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Tailoring Tips */}
          {result.tailoringTips?.length > 0 && (
            <div style={{ padding: '16px 18px', background: 'var(--amber-soft)', borderRadius: 'var(--radius-md)', border: '1px solid #fde68a' }}>
              <p style={{ color: 'var(--amber)', fontWeight: 700, marginBottom: '10px', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertCircle size={14} /> Tailoring Tips
              </p>
              {result.tailoringTips.map((tip, i) => (
                <p key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '6px', paddingLeft: '6px' }}>• {tip}</p>
              ))}
            </div>
          )}

          {/* Verdict */}
          {result.verdict && (
            <div style={{ padding: '14px 18px', background: 'var(--indigo-soft)', borderRadius: 'var(--radius-md)', border: '1px solid #c7d2fe' }}>
              <p style={{ color: 'var(--indigo)', fontSize: '0.9rem', lineHeight: 1.7 }}>📋 {result.verdict}</p>
            </div>
          )}

          <button
            className="btn btn-secondary btn-sm"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => { setResult(null); setJd(''); }}
          >
            <RotateCcw size={14} /> Try Another Job Description
          </button>
        </div>
      )}
    </div>
  );
};

export default JDMatcherPanel;
