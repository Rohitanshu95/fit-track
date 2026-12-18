export default function ProgressRing({ label, value = 0, goal = 100, unit = '' }) {
  const percentage = Math.min(100, Math.round((value / Math.max(1, goal)) * 100));

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderRadius: '12px',
        padding: '12px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{label}</div>
      <div style={{ fontSize: '18px', fontWeight: 700, margin: '4px 0' }}>
        {value} / {goal}{unit}
      </div>
      <div style={{ fontSize: '12px', color: 'var(--accent)' }}>{percentage}%</div>
    </div>
  );
}
