import React, { useState } from 'react';
import { Wand2, Loader2, Plus, RotateCcw } from 'lucide-react';
import { optimizeResume } from '../services/api';
import toast from 'react-hot-toast';

const quickRoles = [
  'Frontend Developer', 'Backend Engineer', 'Full Stack Developer',
  'Data Scientist', 'ML Engineer', 'DevOps Engineer',
];

const ResumeOptimizerPanel = ({ resumeText }) => {
  const [targetRole, setTargetRole] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleOptimize = async () => {
    if (!targetRole.trim()) { toast.error('Please enter a target role'); return; }
    if (!resumeText) { toast.error('No resume text available'); return; }
    setIsLoading(true);
    try {
      const res = await optimizeResume(resumeText, targetRole);
      setResult(res.data);
    } catch {
      toast.error('Optimization failed. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: '28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--violet-soft)', color: 'var(--violet)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Wand2 size={18} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>AI Resume Optimizer</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Rewrite your resume for a specific target role</p>
        </div>
      </div>
      <div className="divider" />

      {!result ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '4px' }}>
          {/* Quick Role Chips */}
          <div>
            <p className="section-label" style={{ marginBottom: '10px' }}>Quick Select</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {quickRoles.map(role => (
                <button
                  key={role}
                  onClick={() => setTargetRole(role)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 100,
                    border: `1.5px solid ${targetRole === role ? 'var(--violet)' : 'var(--border)'}`,
                    background: targetRole === role ? 'var(--violet-soft)' : 'var(--bg-secondary)',
                    color: targetRole === role ? 'var(--violet)' : 'var(--text-secondary)',
                    fontSize: '0.83rem', fontWeight: 600,
                    cursor: 'pointer', transition: 'all 0.15s',
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Text Input */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              className="input"
              value={targetRole}
              onChange={e => setTargetRole(e.target.value)}
              placeholder="Or type your target role..."
              onKeyDown={e => e.key === 'Enter' && handleOptimize()}
            />
            <button
              className="btn btn-primary"
              onClick={handleOptimize}
              disabled={isLoading || !targetRole.trim()}
              style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
            >
              {isLoading
                ? <><Loader2 size={16} className="animate-spin" /> Optimizing...</>
                : <><Wand2 size={16} /> Optimize</>
              }
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingTop: '4px', animation: 'fadeInUp 0.4s ease' }}>
          {/* Optimized Summary */}
          <div style={{ padding: '18px 20px', background: 'var(--violet-soft)', borderRadius: 'var(--radius-md)', border: '1px solid #ddd6fe' }}>
            <p style={{ fontWeight: 700, color: 'var(--violet)', marginBottom: '10px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              ✨ Optimized Professional Summary
            </p>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, fontSize: '0.925rem' }}>{result.optimizedSummary}</p>
          </div>

          {/* Added Keywords */}
          {result.addedKeywords?.length > 0 && (
            <div>
              <p className="section-label" style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Plus size={12} color="var(--emerald)" /> High-Impact Keywords Added
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                {result.addedKeywords.map((kw, i) => (
                  <span key={i} className="chip chip-emerald">{kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Before / After */}
          {result.improvements?.length > 0 && (
            <div>
              <p className="section-label" style={{ marginBottom: '12px' }}>📝 Bullet Point Improvements</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {result.improvements.map((imp, i) => (
                  <div key={i} style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                    <div style={{ padding: '12px 16px', background: 'var(--rose-soft)', borderBottom: '1px solid #fecdd3' }}>
                      <p style={{ fontSize: '0.72rem', color: 'var(--danger)', fontWeight: 700, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Before</p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>{imp.original}</p>
                    </div>
                    <div style={{ padding: '12px 16px', background: 'var(--emerald-soft)' }}>
                      <p style={{ fontSize: '0.72rem', color: 'var(--emerald)', fontWeight: 700, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>After</p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>{imp.improved}</p>
                      {imp.reason && <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px' }}>💡 {imp.reason}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Overall Impact */}
          {result.overallImpact && (
            <div style={{ padding: '14px 18px', background: 'var(--indigo-soft)', borderRadius: 'var(--radius-md)', border: '1px solid #c7d2fe' }}>
              <p style={{ color: 'var(--indigo)', fontSize: '0.9rem', lineHeight: 1.65 }}>🚀 {result.overallImpact}</p>
            </div>
          )}

          <button className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setResult(null)}>
            <RotateCcw size={14} /> Optimize for Another Role
          </button>
        </div>
      )}
    </div>
  );
};

export default ResumeOptimizerPanel;
