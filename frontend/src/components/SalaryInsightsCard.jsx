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
        // The API returns { data: { salaryData: [...], marketInsight: "..." } } 
        // due to double wrapping, we need to handle both cases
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
      <div className="glass-panel" style={{ padding: '32px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
        <Loader2 size={32} className="animate-spin" color="var(--accent-purple)" />
      </div>
    );
  }

  if (!data || !data.salaryData || data.salaryData.length === 0) return null;

  // Format data for chart
  const chartData = data.salaryData.map(d => ({
    name: d.role.split(' ')[0], // abbreviate
    fullName: d.role,
    Entry: d.entry,
    Mid: d.mid,
    Senior: d.senior
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)', padding: '12px', borderRadius: '8px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
          <p style={{ fontWeight: 600, marginBottom: '8px' }}>{payload[0].payload.fullName}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color, fontSize: '0.9rem', marginBottom: '4px' }}>
              {entry.name}: ${entry.value}k
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel" style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px' }}>
        <DollarSign color="var(--success)" />
        <h2 style={{ fontSize: '1.3rem' }}>Salary Insights</h2>
      </div>

      <div style={{ height: '280px', width: '100%', marginBottom: '24px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}k`} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
            <Bar dataKey="Entry" fill="rgba(6, 182, 212, 0.6)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Mid" fill="var(--accent-cyan)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Senior" fill="var(--accent-purple)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
        {data.salaryData.map((d, i) => (
          <div key={i} style={{ minWidth: '200px', flex: 1, padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '12px' }}>{d.role}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <TrendingUp size={14} color="var(--success)" /> {d.trend === 'growing' ? 'High Demand' : 'Stable'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <MapPin size={14} color="var(--accent-pink)" /> {d.topPayingCities?.[0] || 'Remote'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {data.marketInsight && (
        <div style={{ marginTop: '20px', padding: '12px 16px', background: 'rgba(16,185,129,0.05)', borderRadius: '8px', borderLeft: '3px solid var(--success)' }}>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>💡 {data.marketInsight}</p>
        </div>
      )}
    </div>
  );
};

export default SalaryInsightsCard;
