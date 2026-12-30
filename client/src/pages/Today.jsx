import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Moon,
  Scale,
  Trash2,
  User as UserIcon,
  AlertCircle,
  Dumbbell,
  Plus,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useDate } from '../context/DateContext.jsx';
import { formatDisplayDate, shiftDate } from '../utils/date.js';
import MobileShell from '../components/layout/MobileShell.jsx';
import AnimatedRing from '../components/ui/AnimatedRing.jsx';
import BottomSheet from '../components/ui/BottomSheet.jsx';

const SLEEP_QUALITIES = ['poor', 'fair', 'good', 'great'];

export default function Today() {
  const { user } = useAuth();
  const { selectedDate, setSelectedDate, todayStr } = useDate();

  const [day, setDay] = useState(null);
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [weightSheetOpen, setWeightSheetOpen] = useState(false);
  const [sleepSheetOpen, setSleepSheetOpen] = useState(false);
  const [weightInput, setWeightInput] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [sleepQuality, setSleepQuality] = useState('good');

  const fetchDayData = useCallback(async () => {
    setLoading(true);
    try {
      const [daysRes, mealsRes] = await Promise.all([
        api.getDays(selectedDate, selectedDate),
        api.getMeals(selectedDate),
      ]);
      const d = daysRes.days?.[0] || null;
      setDay(d);
      setMeals(mealsRes.meals || []);
      setWeightInput(d?.weight ? String(d.weight) : '');
      setSleepHours(d?.sleep?.hours ? String(d.sleep.hours) : '');
      setSleepQuality(d?.sleep?.quality || 'good');
    } catch {
      // handled gracefully with empty state
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchDayData();
  }, [fetchDayData]);

  const targets = user?.targets || {
    calories: 2000,
    protein: 130,
    carbs: 220,
    fats: 60,
    fiber: 28,
    waterMl: 2500,
  };
  const tdee = user?.tdee || 2000;
  const totals = day?.totals || { calories: 0, protein: 0, fiber: 0, carbs: 0, fats: 0 };
  const eaten = Math.round(totals.calories || 0);
  const remaining = targets.calories - eaten;
  const balance = eaten - tdee;

  const profileWeight = user?.profile?.weightKg || 0;
  const weightDiff = day?.weight && profileWeight ? Math.abs(day.weight - profileWeight) : 0;

  const handleWater = async (delta) => {
    try {
      const res = await api.updateDay(selectedDate, { waterDeltaMl: delta });
      setDay(res.day);
    } catch {
      // ignore
    }
  };

  const handleSaveWeight = async (e) => {
    e.preventDefault();
    if (!weightInput) return;
    const res = await api.updateDay(selectedDate, { weight: Number(weightInput) });
    setDay(res.day);
    setWeightSheetOpen(false);
  };

  const handleSaveSleep = async (e) => {
    e.preventDefault();
    const res = await api.updateDay(selectedDate, {
      sleep: {
        hours: sleepHours ? Number(sleepHours) : null,
        quality: sleepQuality,
      },
    });
    setDay(res.day);
    setSleepSheetOpen(false);
  };

  const handleDeleteMeal = async (mealId) => {
    const res = await api.deleteMeal(mealId);
    setMeals((prev) => prev.filter((m) => m._id !== mealId));
    if (res.day) setDay(res.day);
  };

  const macros = [
    { label: 'Protein', val: totals.protein, target: targets.protein, color: '#38BDF8' },
    { label: 'Carbs', val: totals.carbs, target: targets.carbs, color: '#FBBF24' },
    { label: 'Fats', val: totals.fats, target: targets.fats, color: '#FB7185' },
    { label: 'Fiber', val: totals.fiber, target: targets.fiber, color: '#34D399' },
  ];

  return (
    <MobileShell>
      <div className="px-5 pt-4 safe-top space-y-4">
        {/* Header & Date Switcher */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 bg-card border border-white/[0.08] rounded-full p-1">
            <button
              type="button"
              onClick={() => setSelectedDate(shiftDate(selectedDate, -1))}
              aria-label="Previous day"
              className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 active:bg-surface"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs font-semibold tracking-tight min-w-[92px] text-center">
              {formatDisplayDate(selectedDate)}
            </span>
            <button
              type="button"
              disabled={selectedDate >= todayStr}
              onClick={() => setSelectedDate(shiftDate(selectedDate, 1))}
              aria-label="Next day"
              className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 disabled:opacity-30 active:bg-surface"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <Link
            to="/profile"
            aria-label="Profile"
            className="w-11 h-11 rounded-full bg-card border border-white/[0.08] flex items-center justify-center text-zinc-300"
          >
            <UserIcon className="w-5 h-5" />
          </Link>
        </div>

        {/* >= 2kg weight shift alert */}
        {weightDiff >= 2 && (
          <Link
            to="/profile"
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-volt/10 border border-volt/30 text-xs"
          >
            <AlertCircle className="w-5 h-5 text-volt shrink-0" />
            <div className="flex-1">
              <span className="font-semibold text-volt">Weight shifted by {weightDiff.toFixed(1)} kg.</span>{' '}
              <span className="text-zinc-300">Tap to recalculate your TDEE & targets.</span>
            </div>
          </Link>
        )}

        {/* Calorie Balance Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-3xl bg-card border border-white/[0.08]"
        >
          <div className="flex items-center justify-between gap-4">
            <AnimatedRing value={eaten} max={targets.calories} size={132} strokeWidth={11}>
              <span className="font-display text-2xl font-extrabold tabular-nums">
                {eaten}
              </span>
              <span className="text-[11px] text-zinc-400 tabular-nums">
                / {targets.calories} kcal
              </span>
            </AnimatedRing>

            <div className="flex-1 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Maintenance</span>
                <span className="font-semibold tabular-nums">{tdee} kcal</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Remaining</span>
                <span
                  className={`font-semibold tabular-nums ${
                    remaining >= 0 ? 'text-volt' : 'text-danger'
                  }`}
                >
                  {remaining >= 0 ? `${remaining} left` : `${Math.abs(remaining)} over`}
                </span>
              </div>
              <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between text-xs">
                <span className="text-zinc-400">Net Balance</span>
                <span
                  className={`font-semibold tabular-nums px-2 py-0.5 rounded-full text-[11px] ${
                    balance <= 0
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-warning/15 text-warning'
                  }`}
                >
                  {balance <= 0 ? `${Math.abs(balance)} deficit` : `+${balance} surplus`}
                </span>
              </div>
            </div>
          </div>

          {/* Macros */}
          <div className="grid grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-white/[0.07]">
            {macros.map((m) => {
              const pct = m.target > 0 ? Math.min(100, (m.val / m.target) * 100) : 0;
              return (
                <div key={m.label} className="space-y-1.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] text-zinc-400">{m.label}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-surface overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ type: 'spring', stiffness: 100, damping: 18 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: m.color }}
                    />
                  </div>
                  <div className="text-[11px] font-semibold tabular-nums">
                    {Math.round(m.val)}
                    <span className="text-zinc-500 font-normal">/{m.target}g</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Quick Trackers: Water, Weight, Sleep */}
        <div className="grid grid-cols-3 gap-2.5">
          {/* Water */}
          <div className="p-3.5 rounded-2xl bg-card border border-white/[0.08] flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Droplets className="w-3.5 h-3.5 text-protein" />
              <span>Water</span>
            </div>
            <div className="font-display font-bold text-base tabular-nums mt-2">
              {((day?.waterMl || 0) / 1000).toFixed(2)}L
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <button
                type="button"
                onClick={() => handleWater(-250)}
                className="flex-1 min-h-[34px] rounded-lg bg-surface text-xs font-bold text-zinc-300 active:scale-95"
              >
                -
              </button>
              <button
                type="button"
                onClick={() => handleWater(250)}
                className="flex-1 min-h-[34px] rounded-lg bg-protein/20 text-xs font-bold text-protein active:scale-95"
              >
                +250
              </button>
            </div>
          </div>

          {/* Weight */}
          <button
            type="button"
            onClick={() => setWeightSheetOpen(true)}
            className="p-3.5 rounded-2xl bg-card border border-white/[0.08] text-left flex flex-col justify-between active:scale-[0.98] transition"
          >
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Scale className="w-3.5 h-3.5 text-volt" />
              <span>Weight</span>
            </div>
            <div className="font-display font-bold text-base tabular-nums mt-2">
              {day?.weight ? `${day.weight} kg` : '—'}
            </div>
            <span className="text-[11px] text-zinc-500 mt-2">Tap to log</span>
          </button>

          {/* Sleep */}
          <button
            type="button"
            onClick={() => setSleepSheetOpen(true)}
            className="p-3.5 rounded-2xl bg-card border border-white/[0.08] text-left flex flex-col justify-between active:scale-[0.98] transition"
          >
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Moon className="w-3.5 h-3.5 text-carbs" />
              <span>Sleep</span>
            </div>
            <div className="font-display font-bold text-base tabular-nums mt-2">
              {day?.sleep?.hours ? `${day.sleep.hours}h` : '—'}
            </div>
            <span className="text-[11px] text-zinc-500 capitalize mt-2">
              {day?.sleep?.quality || 'Tap to log'}
            </span>
          </button>
        </div>

        {/* Workout Tag Strip */}
        {day?.workoutType && (
          <Link
            to="/workout"
            className="flex items-center justify-between px-4 py-3 rounded-2xl bg-card border border-white/[0.08]"
          >
            <div className="flex items-center gap-2.5">
              <Dumbbell className="w-4 h-4 text-volt" />
              <span className="text-xs font-medium text-zinc-300">Workout logged</span>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-volt bg-volt/10 px-2.5 py-1 rounded-full">
              {day.workoutType}
            </span>
          </Link>
        )}

        {/* Meals List */}
        <div className="pt-1">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-base">Meals</h2>
            <Link
              to="/add-meal"
              className="text-xs font-semibold text-volt flex items-center gap-1 min-h-[36px] px-2"
            >
              <Plus className="w-4 h-4" /> Add Meal
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 rounded-2xl bg-card animate-pulse" />
              ))}
            </div>
          ) : meals.length === 0 ? (
            <div className="p-6 rounded-2xl bg-card border border-white/[0.07] text-center">
              <p className="text-sm text-zinc-400">No meals logged for this day.</p>
              <Link
                to="/add-meal"
                className="inline-flex items-center gap-1.5 mt-3 px-4 py-2.5 rounded-xl bg-volt text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4" /> Snap or Enter Meal
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {meals.map((meal) => (
                <motion.div
                  key={meal._id}
                  layout
                  className="p-3.5 rounded-2xl bg-card border border-white/[0.08] flex items-center gap-3"
                >
                  {meal.imageUrl ? (
                    <img
                      src={meal.imageUrl}
                      alt={meal.mealType}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 bg-surface"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-surface flex items-center justify-center text-xs font-bold uppercase text-zinc-400 shrink-0">
                      {meal.mealType.slice(0, 3)}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-volt">
                        {meal.mealType}
                      </span>
                      <span className="text-[11px] text-zinc-500 tabular-nums">
                        {Math.round(meal.totals.calories)} kcal • {Math.round(meal.totals.protein)}g P
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 truncate mt-1">
                      {meal.items.map((i) => i.name).join(', ')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteMeal(meal._id)}
                    aria-label="Delete meal"
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-danger active:scale-95"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Weight BottomSheet */}
      <BottomSheet
        open={weightSheetOpen}
        onClose={() => setWeightSheetOpen(false)}
        title="Log Body Weight"
      >
        <form onSubmit={handleSaveWeight} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Weight (kg)</label>
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              required
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="70.5"
              className="w-full min-h-[52px] px-4 rounded-xl bg-surface border border-white/[0.08] text-lg font-bold tabular-nums focus:outline-none focus:border-volt"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[50px] rounded-2xl bg-volt text-white font-display font-bold"
          >
            Save Weight
          </button>
        </form>
      </BottomSheet>

      {/* Sleep BottomSheet */}
      <BottomSheet
        open={sleepSheetOpen}
        onClose={() => setSleepSheetOpen(false)}
        title="Log Sleep"
      >
        <form onSubmit={handleSaveSleep} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Hours slept</label>
            <input
              type="number"
              inputMode="decimal"
              step="0.5"
              min="0"
              max="24"
              required
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              placeholder="7.5"
              className="w-full min-h-[52px] px-4 rounded-xl bg-surface border border-white/[0.08] text-lg font-bold tabular-nums focus:outline-none focus:border-volt"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-2">Quality</label>
            <div className="grid grid-cols-4 gap-2">
              {SLEEP_QUALITIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setSleepQuality(q)}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold capitalize border ${
                    sleepQuality === q
                      ? 'bg-volt text-white border-volt'
                      : 'bg-surface border-white/[0.08] text-zinc-300'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
          <button
            type="submit"
            className="w-full min-h-[50px] rounded-2xl bg-volt text-white font-display font-bold"
          >
            Save Sleep
          </button>
        </form>
      </BottomSheet>
    </MobileShell>
  );
}
