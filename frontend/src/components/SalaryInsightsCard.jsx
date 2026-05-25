import React, { useState, useEffect } from 'react';
import { DollarSign, Loader2, TrendingUp, MapPin } from 'lucide-react';
import { getSalaryInsights } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SalaryInsightsCard = ({ roles }) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSalary = async () => {
      if (!roles || roles.length === 0) return;
      setIsLoading(true);
      try {
        const res = await getSalaryInsights(roles);
        const payload = res.data.data ? res.data.data : res.data;
        setData(payload);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSalary();
  }, [roles]);

  if (isLoading) {
    return (
      <div className="card" style={{ padding: '32px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '240px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <Loader2 size={28} className="animate-spin" color="var(--indigo)" />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Loading salary data...</p>
        </div>
      </div>
    );
  }

  if (!data || !data.salaryData || data.salaryData.length === 0) return null;

  const chartData = data.salaryData.map(d => ({
    name: d.role.split(' ').slice(0, 2).join(' '),
    fullName: d.role,
    Entry: d.entry,
    Mid: d.mid,
    Senior: d.senior,
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'white', border: '1px solid var(--border)',
          padding: '12px 16px', borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)', fontSize: '0.875rem',
        }}>
          <p style={{ fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
            {payload[0].payload.fullName}
          </p>
          {payload.map((entry, i) => (
            <p key={i} style={{ color: entry.color, marginBottom: '3px' }}>
              {entry.name}: <strong>${entry.value}k</strong>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card" style={{ padding: '28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--emerald-soft)', color: 'var(--emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <DollarSign size={18} />
        </div>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Salary Insights</h2>
      </div>
      <div className="divider" />

      {/* Bar Chart */}
      <div style={{ height: '260px', marginBottom: '20px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}k`} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-secondary)' }} />
            <Bar dataKey="Entry" fill="#a5b4fc" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Mid" fill="var(--indigo)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Senior" fill="var(--violet)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', justifyContent: 'center' }}>
        {[{ color: '#a5b4fc', label: 'Entry Level' }, { color: 'var(--indigo)', label: 'Mid Level' }, { color: 'var(--violet)', label: 'Senior Level' }].map((l, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: l.color }} />
            {l.label}
          </div>
        ))}
      </div>

      {/* Role tiles */}
      <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '4px' }}>
        {data.salaryData.map((d, i) => (
          <div key={i} style={{
            minWidth: 180, flex: 1,
            padding: '14px', background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)', border: '1px solid var(--border)',
          }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '10px', color: 'var(--text-primary)' }}>{d.role}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <TrendingUp size={13} color="var(--emerald)" />
                {d.trend === 'growing' ? 'High Demand' : 'Stable Market'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <MapPin size={13} color="var(--rose)" />
                {d.topPayingCities?.[0] || 'Remote'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {data.marketInsight && (
        <div style={{ marginTop: '16px', padding: '12px 16px', background: 'var(--emerald-soft)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--emerald)' }}>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>💡 {data.marketInsight}</p>
        </div>
      )}
    </div>
  );
};

export default SalaryInsightsCard;
