import { useCallback, useEffect, useState } from 'react';
import { Dumbbell, Plus, Trash2, Clock } from 'lucide-react';
import { api } from '../api/client.js';
import { useDate } from '../context/DateContext.jsx';
import MobileShell from '../components/layout/MobileShell.jsx';

const SPLITS = ['push', 'pull', 'legs', 'rest'];

export default function Workout() {
  const { selectedDate } = useDate();

  const [workouts, setWorkouts] = useState([]);
  const [split, setSplit] = useState('push');
  const [durationMin, setDurationMin] = useState('45');
  const [exercises, setExercises] = useState([
    { name: 'Bench Press', sets: [{ reps: 10, weightKg: 60 }] },
  ]);
  const [saving, setSaving] = useState(false);

  const loadWorkouts = useCallback(async () => {
    try {
      const res = await api.getWorkouts(selectedDate);
      setWorkouts(res.workouts || []);
    } catch {
      // ignore
    }
  }, [selectedDate]);

  useEffect(() => {
    loadWorkouts();
  }, [loadWorkouts]);

  const addExercise = () => {
    setExercises((prev) => [...prev, { name: '', sets: [{ reps: 10, weightKg: 20 }] }]);
  };

  const addSet = (exIdx) => {
    setExercises((prev) =>
      prev.map((ex, i) =>
        i === exIdx
          ? {
              ...ex,
              sets: [
                ...ex.sets,
                ex.sets[ex.sets.length - 1] || { reps: 10, weightKg: 20 },
              ],
            }
          : ex
      )
    );
  };

  const updateSet = (exIdx, setIdx, field, val) => {
    setExercises((prev) =>
      prev.map((ex, i) =>
        i === exIdx
          ? {
              ...ex,
              sets: ex.sets.map((s, si) =>
                si === setIdx ? { ...s, [field]: val } : s
              ),
            }
          : ex
      )
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanExercises =
        split === 'rest'
          ? []
          : exercises
              .filter((ex) => ex.name.trim())
              .map((ex) => ({
                name: ex.name.trim(),
                sets: ex.sets.map((s) => ({
                  reps: Number(s.reps) || 1,
                  weightKg: Number(s.weightKg) || 0,
                })),
              }));

      await api.createWorkout({
        date: selectedDate,
        split,
        durationMin: Number(durationMin) || 0,
        exercises: cleanExercises,
      });
      await loadWorkouts();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await api.deleteWorkout(id);
    setWorkouts((prev) => prev.filter((w) => w._id !== id));
  };

  return (
    <MobileShell>
      <div className="px-5 pt-4 safe-top space-y-5 pb-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-extrabold tracking-tight">Workout</h1>
          <span className="text-xs text-zinc-400 tabular-nums">{selectedDate}</span>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Split Selector */}
          <div className="grid grid-cols-4 gap-2">
            {SPLITS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSplit(s)}
                className={`min-h-[44px] rounded-xl text-xs font-bold uppercase tracking-wider border transition ${
                  split === s
                    ? 'bg-volt text-white border-volt'
                    : 'bg-card border-white/[0.08] text-zinc-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {split !== 'rest' && (
            <>
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-white/[0.08]">
                <Clock className="w-4 h-4 text-volt" />
                <span className="text-xs text-zinc-400 flex-1">Duration (minutes)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  className="w-20 min-h-[40px] px-3 rounded-xl bg-surface border border-white/[0.08] text-center text-sm font-bold tabular-nums focus:outline-none focus:border-volt"
                />
              </div>

              <div className="space-y-3">
                {exercises.map((ex, exIdx) => (
                  <div
                    key={exIdx}
                    className="p-4 rounded-2xl bg-card border border-white/[0.08] space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={ex.name}
                        onChange={(e) =>
                          setExercises((prev) =>
                            prev.map((item, i) =>
                              i === exIdx ? { ...item, name: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Exercise name"
                        className="flex-1 min-h-[42px] px-3 rounded-xl bg-surface border border-white/[0.08] text-sm font-semibold focus:outline-none focus:border-volt"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setExercises((prev) => prev.filter((_, i) => i !== exIdx))
                        }
                        className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-zinc-400 hover:text-danger"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {ex.sets.map((s, setIdx) => (
                        <div key={setIdx} className="grid grid-cols-[44px_1fr_1fr] gap-2 items-center">
                          <span className="text-xs font-semibold text-zinc-500 text-center tabular-nums">
                            #{setIdx + 1}
                          </span>
                          <div className="relative">
                            <input
                              type="number"
                              inputMode="numeric"
                              value={s.reps}
                              onChange={(e) => updateSet(exIdx, setIdx, 'reps', e.target.value)}
                              className="w-full min-h-[40px] pl-3 pr-10 rounded-lg bg-surface border border-white/[0.08] text-xs font-bold tabular-nums focus:outline-none focus:border-volt"
                            />
                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-zinc-500">
                              reps
                            </span>
                          </div>
                          <div className="relative">
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.5"
                              value={s.weightKg}
                              onChange={(e) =>
                                updateSet(exIdx, setIdx, 'weightKg', e.target.value)
                              }
                              className="w-full min-h-[40px] pl-3 pr-8 rounded-lg bg-surface border border-white/[0.08] text-xs font-bold tabular-nums focus:outline-none focus:border-volt"
                            />
                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-zinc-500">
                              kg
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => addSet(exIdx)}
                      className="w-full min-h-[38px] rounded-xl bg-surface text-xs font-semibold text-volt"
                    >
                      + Add Set
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addExercise}
                  className="w-full min-h-[46px] rounded-2xl bg-card border border-dashed border-white/15 text-xs font-semibold text-zinc-300 flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Exercise
                </button>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[52px] rounded-2xl bg-volt text-white font-display font-bold text-base active:scale-[0.98] transition-transform"
          >
            {saving ? 'Saving...' : split === 'rest' ? 'Log Rest Day' : 'Save Workout'}
          </button>
        </form>

        {/* Saved Workouts for Day */}
        {workouts.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <h2 className="font-display font-bold text-sm text-zinc-300">Saved Today</h2>
            {workouts.map((w) => (
              <div
                key={w._id}
                className="p-4 rounded-2xl bg-card border border-white/[0.08] flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Dumbbell className="w-4 h-4 text-volt" />
                    <span className="text-xs font-bold uppercase tracking-wider text-volt">
                      {w.split}
                    </span>
                    {w.durationMin > 0 && (
                      <span className="text-xs text-zinc-400 tabular-nums">
                        • {w.durationMin} min
                      </span>
                    )}
                  </div>
                  {w.exercises?.length > 0 && (
                    <p className="text-xs text-zinc-400 mt-1.5">
                      {w.exercises.map((e) => `${e.name} (${e.sets.length} sets)`).join(', ')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(w._id)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-danger"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
}
