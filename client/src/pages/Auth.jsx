import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import MobileShell from '../components/layout/MobileShell.jsx';

export default function Auth() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get('mode') === 'login' ? 'login' : 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user =
        mode === 'register'
          ? await register(name.trim(), email.trim(), password)
          : await login(email.trim(), password);
      navigate(user.onboarded ? '/today' : '/onboarding', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MobileShell hideNav>
      <div className="min-h-dvh px-6 py-6 safe-top safe-bottom flex flex-col">
        <Link
          to="/"
          className="w-11 h-11 rounded-full bg-card border border-white/[0.08] flex items-center justify-center text-zinc-300"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8"
        >
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            {mode === 'register' ? 'Create account' : 'Welcome back'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5">
            {mode === 'register'
              ? 'Set up your profile and calculate your daily TDEE.'
              : 'Sign in to continue your daily log.'}
          </p>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-card border border-white/[0.07] mt-6">
            {['register', 'login'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab);
                  setError('');
                }}
                className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all ${
                  mode === tab
                    ? 'bg-volt text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab === 'register' ? 'Register' : 'Sign In'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rohitanshu"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-surface border border-white/[0.08] text-sm focus:outline-none focus:border-volt"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[48px] px-4 rounded-xl bg-surface border border-white/[0.08] text-sm focus:outline-none focus:border-volt"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full min-h-[48px] pl-4 pr-12 rounded-xl bg-surface border border-white/[0.08] text-sm focus:outline-none focus:border-volt"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password"
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-zinc-400"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[52px] rounded-2xl bg-volt text-white font-display font-bold text-base disabled:opacity-60 active:scale-[0.98] transition-transform mt-2"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'register'
                ? 'Create Account'
                : 'Sign In'}
            </button>
          </form>
        </motion.div>
      </div>
    </MobileShell>
  );
}
