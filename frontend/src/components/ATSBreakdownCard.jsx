import React, { useState } from 'react';
import { Target, TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { getATSBreakdown } from '../services/api';
import toast from 'react-hot-toast';

const StatusIcon = ({ status }) => {
  if (status === 'good') return <TrendingUp size={16} color="var(--success)" />;
  if (status === 'poor') return <TrendingDown size={16} color="var(--danger)" />;
  return <Minus size={16} color="var(--warning)" />;
};

const ATSBreakdownCard = ({ resumeText, initialScore }) => {
  const [breakdown, setBreakdown] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const statusColor = { good: 'var(--success)', warning: 'var(--warning)', poor: 'var(--danger)' };

  const handleFetch = async () => {
    if (!resumeText) { toast.error('No resume text available'); return; }
    setIsLoading(true);
    try {
      const res = await getATSBreakdown(resumeText);
      setBreakdown(res.data);
    } catch (e) {
      toast.error('Failed to load ATS breakdown');
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 75) return 'var(--success)';
    if (score >= 50) return 'var(--warning)';
    return 'var(--danger)';
  };

  return (
    <div className="glass-panel" style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px' }}>
        <Target color="var(--accent-cyan)" />
        <h2 style={{ fontSize: '1.3rem' }}>ATS Score Breakdown</h2>
      </div>

      {/* Overall Score Ring */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '28px' }}>
        <div style={{
          width: '140px', height: '140px', borderRadius: '50%',
          border: `8px solid ${getScoreColor(breakdown?.overallScore ?? initialScore)}`,
          boxShadow: `0 0 30px ${getScoreColor(breakdown?.overallScore ?? initialScore)}40`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0,0,0,0.2)',
        }}>
          <span style={{ fontSize: '2.8rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
            {breakdown?.overallScore ?? initialScore}
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>/ 100</span>
        </div>
        <p style={{ marginTop: '12px', color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center' }}>
          {(breakdown?.overallScore ?? initialScore) >= 80 ? '🎉 Excellent! Your resume is ATS-ready.' :
           (breakdown?.overallScore ?? initialScore) >= 60 ? '⚡ Good, but improvements possible.' :
           '⚠️ Needs work to pass ATS filters.'}
        </p>
      </div>

      {/* Sub-scores */}
      {breakdown ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {breakdown.breakdown?.map((item, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
              <div
                style={{ padding: '14px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
                onClick={() => setExpanded(expanded === i ? null : i)}
              >
                <StatusIcon status={item.status} />
                <span style={{ flex: 1, fontWeight: 500, fontSize: '0.95rem' }}>{item.category}</span>
                <span style={{ fontWeight: 700, color: statusColor[item.status], minWidth: '38px', textAlign: 'right' }}>{item.score}</span>
                <div style={{ width: '80px', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', margin: '0 8px' }}>
                  <div style={{ width: `${item.score}%`, height: '100%', borderRadius: '3px', background: statusColor[item.status], transition: 'width 0.8s ease' }} />
                </div>
                {expanded === i ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
              </div>
              {expanded === i && (
                <div style={{ padding: '0 16px 14px', borderTop: '1px solid var(--glass-border)' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.6', paddingTop: '12px' }}>
                    💡 {item.tip}
                  </p>
                </div>
              )}
            </div>
          ))}
          {breakdown.topRecommendations?.length > 0 && (
            <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(6,182,212,0.05)', borderRadius: '12px', border: '1px solid rgba(6,182,212,0.15)' }}>
              <p style={{ fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '10px', fontSize: '0.9rem' }}>🚀 Top Recommendations</p>
              {breakdown.topRecommendations.map((r, i) => (
                <p key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '6px' }}>• {r}</p>
              ))}
            </div>
          )}
        </div>
      ) : (
        <button className="btn btn-outline" style={{ width: '100%' }} onClick={handleFetch} disabled={isLoading}>
          {isLoading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing...</> : '🔍 Get Detailed Breakdown'}
        </button>
      )}
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default ATSBreakdownCard;
