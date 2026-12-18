export default function ProgressRing({
  label,
  value = 0,
  goal = 100,
  unit = '',
  color = 'var(--accent)',
}) {
  const safeGoal = Math.max(1, goal);
  const ratio = Math.min(1, Math.max(0, value / safeGoal));
  const percentage = Math.round(ratio * 100);
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <div
      className="card"
      style={{
        marginBottom: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '14px 12px',
      }}
    >
      <div style={{ position: 'relative', width: 76, height: 76 }}>
        <svg width="76" height="76" viewBox="0 0 76 76" style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx="38"
            cy="38"
            r={radius}
            fill="none"
            stroke="var(--bg-elevated)"
            strokeWidth="7"
          />
          <circle
            cx="38"
            cy="38"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '13px',
            fontWeight: 700,
          }}
        >
          {percentage}%
        </div>
      </div>

      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '8px' }}>{label}</div>
      <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '2px' }}>
        {value} / {goal}{unit}
      </div>
    </div>
  );
}
