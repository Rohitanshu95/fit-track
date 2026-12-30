import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import MobileShell from '../components/layout/MobileShell.jsx';

const ACTIVITY_OPTIONS = [
  { id: 'sedentary', label: 'Sedentary', desc: 'Desk job, little to no exercise' },
  { id: 'light', label: 'Light', desc: '1–3 workouts per week' },
  { id: 'moderate', label: 'Moderate', desc: '3–5 workouts per week' },
  { id: 'very_active', label: 'Very Active', desc: '6–7 hard sessions per week' },
  { id: 'extra_active', label: 'Extra Active', desc: 'Athlete or physical job + training' },
];

const GOAL_OPTIONS = [
  { id: 'cut', label: 'Cut Fat', desc: 'TDEE − 400 kcal deficit' },
  { id: 'maintain', label: 'Maintain', desc: 'Eat right at maintenance' },
  { id: 'bulk', label: 'Lean Bulk', desc: 'TDEE + 250 kcal surplus' },
];

export default function Onboarding() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    age: user?.profile?.age || 22,
    sex: user?.profile?.sex || 'male',
    heightCm: user?.profile?.heightCm || 175,
    weightKg: user?.profile?.weightKg || 70,
    activityLevel: user?.profile?.activityLevel || 'moderate',
    goal: user?.profile?.goal || 'cut',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const updateField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      const data = await api.updateProfile({
        age: Number(form.age),
        sex: form.sex,
        heightCm: Number(form.heightCm),
        weightKg: Number(form.weightKg),
        activityLevel: form.activityLevel,
        goal: form.goal,
      });
      setUser(data.user);
      navigate('/today', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <MobileShell hideNav>
      <div className="min-h-dvh px-6 py-6 safe-top safe-bottom flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => (step > 0 ? setStep(step - 1) : navigate('/'))}
              className="w-11 h-11 rounded-full bg-card border border-white/[0.08] flex items-center justify-center text-zinc-300"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx <= step ? 'w-8 bg-volt' : 'w-4 bg-surface'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-zinc-400 tabular-nums">
              {step + 1}/3
            </span>
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step-0"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                className="mt-8 space-y-5"
              >
                <div>
                  <h1 className="font-display text-2xl font-extrabold">Body & Basics</h1>
                  <p className="text-sm text-zinc-400 mt-1">
                    Used for the Mifflin-St Jeor BMR equation.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-2">Sex</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['male', 'female'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => updateField('sex', s)}
                        className={`min-h-[48px] rounded-2xl border font-semibold text-sm capitalize transition ${
                          form.sex === s
                            ? 'bg-volt text-white border-volt'
                            : 'bg-card border-white/[0.08] text-zinc-300'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">Age</label>
                    <input
                      type="number"
                      inputMode="numeric"
                      value={form.age}
                      onChange={(e) => updateField('age', e.target.value)}
                      className="w-full min-h-[48px] px-3 rounded-xl bg-surface border border-white/[0.08] text-center font-semibold tabular-nums focus:outline-none focus:border-volt"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">Height (cm)</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={form.heightCm}
                      onChange={(e) => updateField('heightCm', e.target.value)}
                      className="w-full min-h-[48px] px-3 rounded-xl bg-surface border border-white/[0.08] text-center font-semibold tabular-nums focus:outline-none focus:border-volt"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">Weight (kg)</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      value={form.weightKg}
                      onChange={(e) => updateField('weightKg', e.target.value)}
                      className="w-full min-h-[48px] px-3 rounded-xl bg-surface border border-white/[0.08] text-center font-semibold tabular-nums focus:outline-none focus:border-volt"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                className="mt-8 space-y-3"
              >
                <div className="mb-4">
                  <h1 className="font-display text-2xl font-extrabold">Activity Level</h1>
                  <p className="text-sm text-zinc-400 mt-1">
                    Determines your maintenance calories (TDEE).
                  </p>
                </div>

                {ACTIVITY_OPTIONS.map((opt) => {
                  const active = form.activityLevel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('activityLevel', opt.id)}
                      className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition ${
                        active
                          ? 'bg-volt/10 border-volt'
                          : 'bg-card border-white/[0.08]'
                      }`}
                    >
                      <div>
                        <div className={`font-semibold text-sm ${active ? 'text-volt' : 'text-zinc-100'}`}>
                          {opt.label}
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5">{opt.desc}</div>
                      </div>
                      {active && <Check className="w-5 h-5 text-volt shrink-0" />}
                    </button>
                  );
                })}
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                className="mt-8 space-y-3"
              >
                <div className="mb-4">
                  <h1 className="font-display text-2xl font-extrabold">Your Goal</h1>
                  <p className="text-sm text-zinc-400 mt-1">
                    We enforce safe calorie floors (1500M / 1200F).
                  </p>
                </div>

                {GOAL_OPTIONS.map((opt) => {
                  const active = form.goal === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('goal', opt.id)}
                      className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition ${
                        active
                          ? 'bg-volt/10 border-volt'
                          : 'bg-card border-white/[0.08]'
                      }`}
                    >
                      <div>
                        <div className={`font-semibold text-sm ${active ? 'text-volt' : 'text-zinc-100'}`}>
                          {opt.label}
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5">{opt.desc}</div>
                      </div>
                      {active && <Check className="w-5 h-5 text-volt shrink-0" />}
                    </button>
                  );
                })}

                {error && (
                  <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-medium">
                    {error}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => (step < 2 ? setStep(step + 1) : handleSave())}
          className="w-full min-h-[52px] rounded-2xl bg-volt text-white font-display font-bold text-base active:scale-[0.98] transition-transform disabled:opacity-60 mt-6"
        >
          {step < 2 ? 'Continue' : saving ? 'Calculating...' : 'Calculate My Targets'}
        </button>
      </div>
    </MobileShell>
  );
}
