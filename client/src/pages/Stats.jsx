import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, TrendingUp, Target } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getLastNDaysRange, getLocalToday, shiftDate } from '../utils/date.js';
import MobileShell from '../components/layout/MobileShell.jsx';

export default function Stats() {
  const { user } = useAuth();
  const today = getLocalToday();
  const [daysMap, setDaysMap] = useState({});
  const [loading, setLoading] = useState(true);

  const dateList = useMemo(
    () => Array.from({ length: 7 }, (_, i) => shiftDate(today, i - 6)),
    [today]
  );

  useEffect(() => {
    const { from, to } = getLastNDaysRange(today, 7);
    api
      .getDays(from, to)
      .then((res) => {
        const map = {};
        (res.days || []).forEach((d) => {
          map[d.date] = d;
        });
        setDaysMap(map);
      })
      .finally(() => setLoading(false));
  }, [today]);

  const tdee = user?.tdee || 2000;
  const proteinTarget = user?.targets?.protein || 130;

  const series = dateList.map((date) => {
    const d = daysMap[date];
    return {
      date,
      short: new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'narrow' }),
      calories: Math.round(d?.totals?.calories || 0),
      protein: Math.round(d?.totals?.protein || 0),
      weight: d?.weight ?? null,
    };
  });

  const loggedDays = series.filter((s) => s.calories > 0);
  const avgCalories = loggedDays.length
    ? Math.round(loggedDays.reduce((sum, s) => sum + s.calories, 0) / loggedDays.length)
    : 0;
  const proteinHitDays = series.filter((s) => s.protein >= proteinTarget).length;

  const maxCal = Math.max(tdee * 1.15, ...series.map((s) => s.calories), 100);
  const maxProt = Math.max(proteinTarget * 1.2, ...series.map((s) => s.protein), 50);

  const weights = series.filter((s) => s.weight !== null);
  const minW = weights.length ? Math.min(...weights.map((w) => w.weight)) - 1 : 60;
  const maxW = weights.length ? Math.max(...weights.map((w) => w.weight)) + 1 : 80;

  return (
    <MobileShell>
      <div className="px-5 pt-4 safe-top space-y-4 pb-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">7-Day Stats</h1>
          <p className="text-xs text-zinc-400 mt-0.5">Rolling weekly consistency & trends</p>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-card border border-white/[0.08]">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Flame className="w-4 h-4 text-volt" />
              <span>Avg Intake vs TDEE</span>
            </div>
            <div className="font-display text-xl font-extrabold tabular-nums mt-2">
              {avgCalories} <span className="text-xs font-normal text-zinc-500">/ {tdee}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-card border border-white/[0.08]">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Target className="w-4 h-4 text-protein" />
              <span>Protein Goal Met</span>
            </div>
            <div className="font-display text-xl font-extrabold tabular-nums mt-2">
              {proteinHitDays} <span className="text-xs font-normal text-zinc-500">/ 7 days</span>
            </div>
          </div>
        </div>

        {/* Calories Chart */}
        <div className="p-4 rounded-3xl bg-card border border-white/[0.08]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-sm">Calories (7d)</h2>
            <span className="text-[11px] text-zinc-400 tabular-nums">TDEE: {tdee} kcal</span>
          </div>

          {loading ? (
            <div className="h-36 rounded-xl bg-surface animate-pulse" />
          ) : (
            <div className="relative h-36 flex items-end justify-between gap-2 pt-4">
              {/* TDEE reference line */}
              <div
                className="absolute left-0 right-0 border-t border-dashed border-volt/40 pointer-events-none"
                style={{ bottom: `${Math.min(95, (tdee / maxCal) * 100)}%` }}
              />
              {series.map((s) => {
                const h = Math.max(4, (s.calories / maxCal) * 100);
                return (
                  <div key={s.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] text-zinc-400 tabular-nums">
                      {s.calories > 0 ? s.calories : ''}
                    </span>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                      className="w-full max-w-[28px] rounded-t-lg bg-volt/85"
                    />
                    <span className="text-[11px] text-zinc-500 font-medium">{s.short}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Protein Chart */}
        <div className="p-4 rounded-3xl bg-card border border-white/[0.08]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-sm">Protein (7d)</h2>
            <span className="text-[11px] text-zinc-400 tabular-nums">Target: {proteinTarget}g</span>
          </div>

          <div className="relative h-32 flex items-end justify-between gap-2 pt-4">
            <div
              className="absolute left-0 right-0 border-t border-dashed border-protein/40 pointer-events-none"
              style={{ bottom: `${Math.min(95, (proteinTarget / maxProt) * 100)}%` }}
            />
            {series.map((s) => {
              const h = Math.max(4, (s.protein / maxProt) * 100);
              return (
                <div key={s.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] text-zinc-400 tabular-nums">
                    {s.protein > 0 ? `${s.protein}g` : ''}
                  </span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                    className={`w-full max-w-[28px] rounded-t-lg ${
                      s.protein >= proteinTarget ? 'bg-protein' : 'bg-protein/45'
                    }`}
                  />
                  <span className="text-[11px] text-zinc-500 font-medium">{s.short}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Body Weight Trend */}
        <div className="p-4 rounded-3xl bg-card border border-white/[0.08]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-volt" />
              <h2 className="font-display font-bold text-sm">Body Weight (7d)</h2>
            </div>
            <span className="text-[11px] text-zinc-400 tabular-nums">
              {weights.length ? `Latest: ${weights[weights.length - 1].weight} kg` : 'No logs'}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 items-end h-20">
            {series.map((s) => {
              const ratio =
                s.weight !== null && maxW > minW
                  ? ((s.weight - minW) / (maxW - minW)) * 75 + 20
                  : 10;
              return (
                <div key={s.date} className="flex flex-col items-center justify-end h-full gap-1">
                  <span className="text-[10px] text-zinc-300 tabular-nums">
                    {s.weight !== null ? s.weight : '—'}
                  </span>
                  <div
                    className={`w-2.5 rounded-full ${
                      s.weight !== null ? 'bg-volt' : 'bg-surface'
                    }`}
                    style={{ height: `${ratio}%` }}
                  />
                  <span className="text-[10px] text-zinc-500">{s.short}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </MobileShell>
  );
}
