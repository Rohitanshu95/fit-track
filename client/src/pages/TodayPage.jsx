import { DAILY_GOALS } from '../config/goals.js';
import { useSelectedDate } from '../context/DateContext.jsx';
import { useDailyLog } from '../hooks/useDailyLog.js';
import ProgressRing from '../components/ProgressRing.jsx';

export default function TodayPage() {
  const { selectedDate } = useSelectedDate();
  const { log, loading } = useDailyLog();

  if (loading) {
    return <p>Loading day log...</p>;
  }

  return (
    <section>
      <header style={{ marginBottom: '16px' }}>
        <h1 style={{ margin: 0, fontSize: '22px' }}>FitTrack</h1>
        <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '14px' }}>
          {selectedDate}
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
        <ProgressRing label="Calories" value={0} goal={DAILY_GOALS.calories} unit=" kcal" />
        <ProgressRing label="Protein" value={0} goal={DAILY_GOALS.protein} unit="g" />
        <ProgressRing label="Fiber" value={0} goal={DAILY_GOALS.fiber} unit="g" />
        <ProgressRing label="Water" value={log?.waterMl ?? 0} goal={DAILY_GOALS.waterMl} unit=" ml" />
      </div>
    </section>
  );
}
