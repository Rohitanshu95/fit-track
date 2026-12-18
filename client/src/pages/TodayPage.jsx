import { ChevronLeft, ChevronRight, Droplets, LogOut, Camera } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { auth } from '../config/firebase.js';
import { DAILY_GOALS } from '../config/goals.js';
import { useSelectedDate } from '../context/DateContext.jsx';
import { useDailyLog } from '../hooks/useDailyLog.js';
import { deleteMealApi } from '../services/api.js';
import { formatReadableDate, shiftDateKey } from '../utils/date.js';
import ProgressRing from '../components/ProgressRing.jsx';
import MealCard from '../components/MealCard.jsx';

export default function TodayPage() {
  const navigate = useNavigate();
  const { selectedDate, setSelectedDate } = useSelectedDate();
  const { log, loading, error, refresh, adjustWater } = useDailyLog();

  const handleDeleteMeal = async (mealId) => {
    await deleteMealApi(selectedDate, mealId);
    refresh();
  };

  const totals = log?.totals || { calories: 0, protein: 0, fiber: 0 };

  return (
    <section>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '22px' }}>FitTrack</h1>
          <p style={{ margin: '2px 0 0', color: 'var(--text-muted)', fontSize: '13px' }}>
            {selectedDate}
          </p>
        </div>

        <button
          type="button"
          className="btn"
          onClick={() => signOut(auth)}
          aria-label="Sign out"
          style={{ minHeight: 42, padding: '8px 12px' }}
        >
          <LogOut size={18} />
        </button>
      </header>

      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 12px',
        }}
      >
        <button
          type="button"
          className="btn"
          onClick={() => setSelectedDate(shiftDateKey(selectedDate, -1))}
          aria-label="Previous day"
          style={{ minHeight: 44, padding: '8px 14px' }}
        >
          <ChevronLeft size={20} />
        </button>

        <div style={{ fontWeight: 700, fontSize: '16px' }}>
          {formatReadableDate(selectedDate)}
        </div>

        <button
          type="button"
          className="btn"
          onClick={() => setSelectedDate(shiftDateKey(selectedDate, 1))}
          aria-label="Next day"
          style={{ minHeight: 44, padding: '8px 14px' }}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {error && (
        <p style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</p>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading day log...</p>
      ) : (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '12px',
              marginBottom: '12px',
            }}
          >
            <ProgressRing
              label="Calories"
              value={totals.calories}
              goal={DAILY_GOALS.calories}
              unit=" kcal"
              color="var(--accent)"
            />
            <ProgressRing
              label="Protein"
              value={totals.protein}
              goal={DAILY_GOALS.protein}
              unit="g"
              color="var(--accent-protein)"
            />
            <ProgressRing
              label="Fiber"
              value={totals.fiber}
              goal={DAILY_GOALS.fiber}
              unit="g"
              color="var(--accent-fiber)"
            />
            <ProgressRing
              label="Water"
              value={log?.waterMl ?? 0}
              goal={DAILY_GOALS.waterMl}
              unit=" ml"
              color="var(--accent-water)"
            />
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Droplets size={18} color="var(--accent-water)" />
                Water Intake
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                {log?.waterMl ?? 0} ml
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              <button type="button" className="btn" onClick={() => adjustWater(-250)}>
                -250 ml
              </button>
              <button type="button" className="btn" onClick={() => adjustWater(250)}>
                +250 ml
              </button>
              <button type="button" className="btn btn-primary" onClick={() => adjustWater(500)}>
                +500 ml
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0 10px' }}>
            <h2 style={{ margin: 0, fontSize: '17px' }}>Meals ({log?.meals?.length || 0})</h2>
            <button
              type="button"
              className="btn btn-primary"
              style={{ minHeight: 40, padding: '8px 12px', fontSize: '14px' }}
              onClick={() => navigate('/log-meal')}
            >
              <Camera size={16} />
              Add Meal
            </button>
          </div>

          {log?.meals?.length ? (
            log.meals.map((meal) => (
              <MealCard key={meal.id} meal={meal} onDelete={handleDeleteMeal} />
            ))
          ) : (
            <div className="card" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              No meals logged for {formatReadableDate(selectedDate)} yet.
            </div>
          )}

          <h2 style={{ margin: '16px 0 10px', fontSize: '17px' }}>
            Workouts ({log?.workouts?.length || 0})
          </h2>

          {log?.workouts?.length ? (
            log.workouts.map((w) => (
              <div key={w.id} className="card">
                <div style={{ fontWeight: 700 }}>{w.exercise}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {w.sets} sets × {w.reps} reps @ {w.weightKg} kg
                </div>
              </div>
            ))
          ) : (
            <div className="card" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              No workouts logged for {formatReadableDate(selectedDate)}.
            </div>
          )}
        </>
      )}
    </section>
  );
}
