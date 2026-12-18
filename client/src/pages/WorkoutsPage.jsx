import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useSelectedDate } from '../context/DateContext.jsx';
import { useDailyLog } from '../hooks/useDailyLog.js';
import { deleteWorkoutApi, logWorkoutApi } from '../services/api.js';

export default function WorkoutsPage() {
  const { selectedDate } = useSelectedDate();
  const { log, loading, refresh } = useDailyLog();

  const [exercise, setExercise] = useState('');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('10');
  const [weightKg, setWeightKg] = useState('20');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!exercise.trim()) return;
    setSaving(true);
    setError('');
    try {
      await logWorkoutApi({
        date: selectedDate,
        exercise: exercise.trim(),
        sets: Number(sets) || 0,
        reps: Number(reps) || 0,
        weightKg: Number(weightKg) || 0,
        notes,
      });
      setExercise('');
      setNotes('');
      refresh();
    } catch (err) {
      setError(err.message || 'Failed to log workout');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (workoutId) => {
    await deleteWorkoutApi(selectedDate, workoutId);
    refresh();
  };

  return (
    <section>
      <h1 style={{ marginTop: 0, fontSize: '22px' }}>Workouts ({selectedDate})</h1>

      <form onSubmit={handleSubmit} className="card">
        <div style={{ marginBottom: '12px' }}>
          <label className="label" htmlFor="exercise-name">Exercise</label>
          <input
            id="exercise-name"
            className="input"
            value={exercise}
            onChange={(e) => setExercise(e.target.value)}
            placeholder="e.g., Bench Press, Squat, Lat Pulldown"
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '12px' }}>
          <div>
            <label className="label" htmlFor="workout-sets">Sets</label>
            <input
              id="workout-sets"
              className="input"
              type="number"
              inputMode="numeric"
              value={sets}
              onChange={(e) => setSets(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="workout-reps">Reps</label>
            <input
              id="workout-reps"
              className="input"
              type="number"
              inputMode="numeric"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="workout-weight">Weight (kg)</label>
            <input
              id="workout-weight"
              className="input"
              type="number"
              inputMode="decimal"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label className="label" htmlFor="workout-notes">Notes (optional)</label>
          <input
            id="workout-notes"
            className="input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Felt strong, RPE 8"
          />
        </div>

        {error && <p style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</p>}

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
          <Plus size={18} />
          {saving ? 'Saving...' : 'Log Exercise'}
        </button>
      </form>

      <h2 style={{ margin: '16px 0 10px', fontSize: '17px' }}>
        Logged Exercises ({log?.workouts?.length || 0})
      </h2>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading workouts...</p>
      ) : log?.workouts?.length ? (
        log.workouts.map((w) => (
          <div
            key={w.id}
            className="card"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>{w.exercise}</div>
              <div style={{ fontSize: '14px', color: 'var(--accent)', marginTop: '2px' }}>
                {w.sets} sets × {w.reps} reps @ {w.weightKg} kg
              </div>
              {w.notes && (
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {w.notes}
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => handleDelete(w.id)}
              aria-label="Delete workout"
              style={{ minHeight: 40, padding: '8px 10px' }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))
      ) : (
        <div className="card" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
          No exercises logged for this date yet.
        </div>
      )}
    </section>
  );
}
