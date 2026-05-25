import React, { useState } from 'react';
import { Target, TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { getATSBreakdown } from '../services/api';
import toast from 'react-hot-toast';

const StatusIcon = ({ status }) => {
  if (status === 'good') return <TrendingUp size={15} color="var(--emerald)" />;
  if (status === 'poor') return <TrendingDown size={15} color="var(--danger)" />;
  return <Minus size={15} color="var(--warning)" />;
};

const ATSBreakdownCard = ({ resumeText, initialScore }) => {
  const [breakdown, setBreakdown] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const statusColor = {
    good: 'var(--emerald)',
    warning: 'var(--warning)',
    poor: 'var(--danger)',
  };
  const statusBg = {
    good: 'var(--emerald-soft)',
    warning: 'var(--amber-soft)',
    poor: 'var(--rose-soft)',
  };

  const handleFetch = async () => {
    if (!resumeText) { toast.error('No resume text available'); return; }
    setIsLoading(true);
    try {
      const res = await getATSBreakdown(resumeText);
      setBreakdown(res.data);
    } catch {
      toast.error('Failed to load ATS breakdown');
    } finally {
      setIsLoading(false);
    }
  };

  const score = breakdown?.overallScore ?? initialScore;

  const getScoreColor = (s) => {
    if (s >= 75) return 'var(--emerald)';
    if (s >= 50) return 'var(--warning)';
    return 'var(--danger)';
  };

  const getScoreLabel = (s) => {
    if (s >= 80) return { text: 'Excellent — ATS ready!', bg: 'var(--emerald-soft)', color: 'var(--emerald)' };
    if (s >= 60) return { text: 'Good — some improvements possible', bg: 'var(--amber-soft)', color: 'var(--amber)' };
    return { text: 'Needs work to pass ATS filters', bg: 'var(--rose-soft)', color: 'var(--danger)' };
  };

  const label = getScoreLabel(score);
  const scoreColor = getScoreColor(score);

  const circumference = 2 * Math.PI * 44;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="card" style={{ padding: '28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--sky-soft)', color: 'var(--sky)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Target size={18} />
        </div>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>ATS Score Breakdown</h2>
      </div>
      <div className="divider" />

      {/* Score Ring */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '24px', paddingTop: '8px' }}>
        <div style={{ position: 'relative', width: 120, height: 120 }}>
          <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="60" cy="60" r="44" fill="none" stroke="var(--border)" strokeWidth="10" />
            <circle
              cx="60" cy="60" r="44"
              fill="none"
              stroke={scoreColor}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1, fontFamily: 'var(--font-heading)' }}>
              {score}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>/100</span>
          </div>
        </div>
        <div style={{
          marginTop: '14px',
          padding: '5px 14px',
          borderRadius: 100,
          background: label.bg,
          color: label.color,
          fontSize: '0.82rem',
          fontWeight: 600,
        }}>
          {label.text}
        </div>
      </div>

      {/* Sub-scores or CTA */}
      {breakdown ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {breakdown.breakdown?.map((item, i) => (
            <div
              key={i}
              style={{
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                overflow: 'hidden',
                background: 'var(--bg-secondary)',
              }}
            >
              <div
                style={{
                  padding: '12px 14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
                onClick={() => setExpanded(expanded === i ? null : i)}
              >
                <StatusIcon status={item.status} />
                <span style={{ flex: 1, fontWeight: 500, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  {item.category}
                </span>
                <span style={{ fontWeight: 700, color: statusColor[item.status], fontSize: '0.9rem', minWidth: 30, textAlign: 'right' }}>
                  {item.score}
                </span>
                <div style={{ width: 64, height: 5, background: 'var(--border)', borderRadius: 100, margin: '0 6px' }}>
                  <div style={{ width: `${item.score}%`, height: '100%', borderRadius: 100, background: statusColor[item.status], transition: 'width 0.8s ease' }} />
                </div>
                {expanded === i ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
              </div>
              {expanded === i && (
                <div style={{ padding: '10px 14px 14px', borderTop: '1px solid var(--border)' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.6 }}>
                    💡 {item.tip}
                  </p>
                </div>
              )}
            </div>
          ))}

          {breakdown.topRecommendations?.length > 0 && (
            <div style={{ marginTop: '12px', padding: '14px 16px', background: 'var(--sky-soft)', borderRadius: 'var(--radius-md)', border: '1px solid #bae6fd' }}>
              <p style={{ fontWeight: 700, color: 'var(--sky)', marginBottom: '8px', fontSize: '0.85rem' }}>🚀 Top Recommendations</p>
              {breakdown.topRecommendations.map((r, i) => (
                <p key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '4px' }}>• {r}</p>
              ))}
            </div>
          )}
        </div>
      ) : (
        <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }} onClick={handleFetch} disabled={isLoading}>
          {isLoading
            ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</>
            : '🔍 Get Detailed Breakdown'
          }
        </button>
      )}
    </div>
  );
};

export default ATSBreakdownCard;
