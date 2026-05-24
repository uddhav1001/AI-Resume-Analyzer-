import React, { useState } from 'react';
import { Wand2, Loader2, ArrowRight, Plus } from 'lucide-react';
import { optimizeResume } from '../services/api';
import toast from 'react-hot-toast';

const ResumeOptimizerPanel = ({ resumeText }) => {
  const [targetRole, setTargetRole] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const quickRoles = ['Frontend Developer', 'Backend Engineer', 'Full Stack Developer', 'Data Scientist', 'ML Engineer', 'DevOps Engineer'];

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
    <div className="glass-panel" style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px' }}>
        <Wand2 color="var(--accent-pink)" />
        <div>
          <h2 style={{ fontSize: '1.3rem' }}>AI Resume Optimizer</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>Rewrite your resume for a specific role</p>
        </div>
      </div>

      {!result ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '10px' }}>Quick select a role:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
              {quickRoles.map(role => (
                <button
                  key={role}
                  onClick={() => setTargetRole(role)}
                  style={{
                    background: targetRole === role ? 'rgba(236,72,153,0.15)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${targetRole === role ? 'rgba(236,72,153,0.4)' : 'var(--glass-border)'}`,
                    color: targetRole === role ? 'var(--accent-pink)' : 'var(--text-secondary)',
                    padding: '6px 14px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.85rem',
                    transition: 'all 0.2s',
                  }}
                >{role}</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              value={targetRole}
              onChange={e => setTargetRole(e.target.value)}
              placeholder="Or type your target role..."
              style={{
                flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)',
                borderRadius: '10px', padding: '12px 16px', color: 'var(--text-primary)',
                fontFamily: 'var(--font-body)', outline: 'none', fontSize: '0.95rem',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--accent-pink)'}
              onBlur={e => e.target.style.borderColor = 'var(--glass-border)'}
              onKeyDown={e => e.key === 'Enter' && handleOptimize()}
            />
            <button className="btn btn-primary" onClick={handleOptimize} disabled={isLoading || !targetRole.trim()}
              style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)', whiteSpace: 'nowrap' }}>
              {isLoading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Optimizing...</> : <><Wand2 size={16} /> Optimize</>}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.5s ease' }}>
          {/* Optimized Summary */}
          <div style={{ padding: '20px', background: 'rgba(236,72,153,0.05)', borderRadius: '12px', border: '1px solid rgba(236,72,153,0.2)' }}>
            <p style={{ color: 'var(--accent-pink)', fontWeight: 600, marginBottom: '10px', fontSize: '0.9rem' }}>✨ Optimized Professional Summary</p>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', fontSize: '0.95rem' }}>{result.optimizedSummary}</p>
          </div>

          {/* Added Keywords */}
          {result.addedKeywords?.length > 0 && (
            <div>
              <p style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '10px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Plus size={14} color="var(--success)" /> Added High-Impact Keywords
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {result.addedKeywords.map((kw, i) => (
                  <span key={i} style={{ background: 'rgba(16,185,129,0.1)', color: '#6ee7b7', border: '1px solid rgba(16,185,129,0.2)', padding: '4px 12px', borderRadius: '8px', fontSize: '0.85rem' }}>{kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Before / After Improvements */}
          {result.improvements?.length > 0 && (
            <div>
              <p style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px', fontSize: '0.9rem' }}>📝 Bullet Point Improvements</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {result.improvements.map((imp, i) => (
                  <div key={i} style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                    <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.04)', borderBottom: '1px solid var(--glass-border)' }}>
                      <p style={{ fontSize: '0.8rem', color: 'var(--danger)', marginBottom: '4px', fontWeight: 600 }}>BEFORE</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: '1.5' }}>{imp.original}</p>
                    </div>
                    <div style={{ padding: '12px 16px', background: 'rgba(16,185,129,0.04)' }}>
                      <p style={{ fontSize: '0.8rem', color: 'var(--success)', marginBottom: '4px', fontWeight: 600 }}>AFTER</p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.5' }}>{imp.improved}</p>
                      {imp.reason && <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px' }}>💡 {imp.reason}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.overallImpact && (
            <div style={{ padding: '14px 18px', background: 'rgba(124,58,237,0.06)', borderRadius: '10px', border: '1px solid rgba(124,58,237,0.2)' }}>
              <p style={{ color: 'var(--accent-purple-light)', fontSize: '0.9rem', lineHeight: '1.6' }}>🚀 {result.overallImpact}</p>
            </div>
          )}

          <button className="btn btn-outline" onClick={() => { setResult(null); }}>
            ← Optimize for Another Role
          </button>
        </div>
      )}
      <style>{`@keyframes spin{100%{transform:rotate(360deg)}} @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
};

export default ResumeOptimizerPanel;
