import { useEffect, useState } from 'react';
import { DAILY_GOALS } from '../config/goals.js';
import { useSelectedDate } from '../context/DateContext.jsx';
import { getWeeklySummaryApi } from '../services/api.js';

export default function WeeklyPage() {
  const { selectedDate } = useSelectedDate();
  const [days, setDays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    getWeeklySummaryApi(selectedDate)
      .then((data) => {
        if (active) setDays(data.days || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load weekly summary');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  const proteinHits = days.filter((d) => d.protein >= DAILY_GOALS.protein).length;
  const maxCalories = Math.max(DAILY_GOALS.calories, ...days.map((d) => d.calories || 0), 1);

  return (
    <section>
      <h1 style={{ marginTop: 0, fontSize: '22px' }}>Weekly Overview</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '-6px' }}>
        7 days ending {selectedDate}
      </p>

      {error && <p style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</p>}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading weekly stats...</p>
      ) : (
        <>
          <div className="card">
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Protein Target Hits</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent-protein)', marginTop: '4px' }}>
              {proteinHits} / {days.length} days
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Target: {DAILY_GOALS.protein}g protein/day
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: '16px' }}>Daily Calories & Protein</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {days.map((d) => {
                const widthPct = Math.round(((d.calories || 0) / maxCalories) * 100);
                const hitProtein = d.protein >= DAILY_GOALS.protein;
                return (
                  <div key={d.date}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                      <span>{d.date.slice(5)}</span>
                      <span>
                        {d.calories} kcal •{' '}
                        <strong style={{ color: hitProtein ? 'var(--accent)' : 'var(--text-muted)' }}>
                          {d.protein}g P
                        </strong>
                      </span>
                    </div>
                    <div style={{ height: '10px', backgroundColor: 'var(--bg-primary)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${widthPct}%`,
                          height: '100%',
                          backgroundColor: hitProtein ? 'var(--accent)' : 'var(--accent-protein)',
                          borderRadius: '999px',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
