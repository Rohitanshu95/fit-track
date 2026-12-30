import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import MobileShell from '../components/layout/MobileShell.jsx';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    age: user?.profile?.age || 22,
    sex: user?.profile?.sex || 'male',
    heightCm: user?.profile?.heightCm || 175,
    weightKg: user?.profile?.weightKg || 70,
    activityLevel: user?.profile?.activityLevel || 'moderate',
    goal: user?.profile?.goal || 'cut',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await api.updateProfile({
        ...form,
        age: Number(form.age),
        heightCm: Number(form.heightCm),
        weightKg: Number(form.weightKg),
      });
      setUser(res.user);
      setSavedMsg('Targets recalculated and saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <MobileShell hideNav>
      <div className="px-5 pt-4 pb-8 safe-top safe-bottom space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/today')}
            className="w-11 h-11 rounded-full bg-card border border-white/[0.08] flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-lg">Profile & Targets</h1>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            className="w-11 h-11 rounded-full bg-card border border-white/[0.08] flex items-center justify-center text-danger"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        {/* Current Calculated Targets */}
        <div className="p-4 rounded-3xl bg-card border border-white/[0.08] grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="text-[11px] text-zinc-400">BMR</div>
            <div className="font-display font-bold text-lg tabular-nums">{user?.bmr || 0}</div>
          </div>
          <div>
            <div className="text-[11px] text-zinc-400">TDEE</div>
            <div className="font-display font-bold text-lg tabular-nums text-volt">
              {user?.tdee || 0}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-zinc-400">Goal kcal</div>
            <div className="font-display font-bold text-lg tabular-nums">
              {user?.targets?.calories || 0}
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Age</label>
              <input
                type="number"
                inputMode="numeric"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="w-full min-h-[46px] px-3 rounded-xl bg-surface border border-white/[0.08] text-sm font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Height (cm)</label>
              <input
                type="number"
                inputMode="decimal"
                value={form.heightCm}
                onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                className="w-full min-h-[46px] px-3 rounded-xl bg-surface border border-white/[0.08] text-sm font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Weight (kg)</label>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                value={form.weightKg}
                onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
                className="w-full min-h-[46px] px-3 rounded-xl bg-surface border border-white/[0.08] text-sm font-semibold tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Activity Level</label>
            <select
              value={form.activityLevel}
              onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}
              className="w-full min-h-[48px] px-3 rounded-xl bg-surface border border-white/[0.08] text-sm"
            >
              <option value="sedentary">Sedentary (1.2)</option>
              <option value="light">Light (1.375)</option>
              <option value="moderate">Moderate (1.55)</option>
              <option value="very_active">Very Active (1.725)</option>
              <option value="extra_active">Extra Active (1.9)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Goal</label>
            <div className="grid grid-cols-3 gap-2">
              {['cut', 'maintain', 'bulk'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setForm({ ...form, goal: g })}
                  className={`min-h-[44px] rounded-xl text-xs font-bold capitalize border ${
                    form.goal === g
                      ? 'bg-volt text-white border-volt'
                      : 'bg-card border-white/[0.08] text-zinc-300'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {savedMsg && (
            <div className="p-3 rounded-xl bg-volt/10 border border-volt/30 text-volt text-xs font-medium">
              {savedMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[52px] rounded-2xl bg-volt text-white font-display font-bold text-base"
          >
            {saving ? 'Recalculating...' : 'Save & Recalculate'}
          </button>
        </form>
      </div>
    </MobileShell>
  );
}
