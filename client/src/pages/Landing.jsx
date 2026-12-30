import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Camera,
  Flame,
  Dumbbell,
  Bot,
  Star,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import MobileShell from '../components/layout/MobileShell.jsx';

const FEATURE_ROWS = [
  {
    id: 'ai-meals',
    title: 'AI MEAL VISION',
    icon: Camera,
    detail:
      'Snap Indian home-style plates or gym meals. Gemini estimates grams, calories, protein, carbs, fats & fiber—editable before saving.',
  },
  {
    id: 'nutrition',
    title: 'NUTRITION PLAN',
    icon: Flame,
    detail:
      'Mifflin-St Jeor BMR, activity multiplier, safe calorie floors (1500M / 1200F), and live deficit or surplus tracking.',
  },
  {
    id: 'progress',
    title: 'PROGRESS TRACKING',
    icon: Dumbbell,
    detail:
      'Log Push/Pull/Legs splits, sets, reps, weight, 250 ml water steps, sleep quality, and 7-day rolling charts.',
  },
  {
    id: 'coach',
    title: 'AI FITNESS COACH',
    icon: Bot,
    detail:
      'Per-day threads grounded in your real meals, workouts, and 7-day intake—zero generic advice.',
  },
];

const PLANS = [
  {
    tag: 'TDEE − 400 KCAL',
    name: 'CUT PROTOCOL',
    cta: 'Start Training',
    desc: 'High-protein fat loss with 1.8g/kg protein and strict 1500M / 1200F calorie floors.',
    featured: true,
  },
  {
    tag: 'TDEE + 250 KCAL',
    name: 'LEAN BULK PRO',
    cta: 'Go Pro',
    desc: 'Controlled surplus paired with Push / Pull / Legs progressive overload tracking.',
    featured: false,
  },
];

function StudioImage({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

const HERO_WORDS = ['FASTER.', 'STRONGER.', 'LEANER.'];

export default function Landing() {
  const { user } = useAuth();
  const [openRow, setOpenRow] = useState('ai-meals');
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setWordIdx((i) => (i + 1) % HERO_WORDS.length);
    }, 2400);
    return () => clearInterval(id);
  }, []);
  const primaryHref = user
    ? user.onboarded
      ? '/today'
      : '/onboarding'
    : '/auth?mode=register';

  return (
    <MobileShell hideNav>
      <div className="min-h-dvh bg-obsidian text-white overflow-x-hidden">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-obsidian/90 backdrop-blur-md border-b border-white/[0.07] px-5 py-3.5 safe-top flex items-center justify-between">
          <Link to="/" className="font-display text-2xl font-extrabold tracking-wide uppercase">
            FIT<span className="text-volt">TRACK</span>
          </Link>
          <Link
            to={user ? primaryHref : '/auth?mode=login'}
            className="px-4 py-2 rounded-md border border-white/20 bg-card text-xs font-semibold tracking-wide hover:border-volt transition"
          >
            {user ? 'Open App' : 'Join Now'}
          </Link>
        </header>

        {/* Hero Section */}
        <section className="relative px-5 pt-7 pb-6 overflow-hidden border-b border-white/[0.07]">
          {/* Subtle top-center studio spotlight */}
          <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-white/[0.06] blur-[90px]" />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-white/10 text-[11px] font-medium text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              AI-Powered Fitness Platform
            </div>

            <h1 className="font-display text-[48px] font-extrabold uppercase leading-[0.94] tracking-tight mt-4">
              {['TRAIN', 'SMARTER', 'TRANSFORM'].map((line, i) => (
                <span key={line} className="block overflow-hidden">
                  <motion.span
                    initial={{ y: '110%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{
                      delay: 0.06 + i * 0.08,
                      duration: 0.5,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="block"
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
              <span className="block overflow-hidden h-[1.02em]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={HERO_WORDS[wordIdx]}
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    className="block text-volt drop-shadow-[0_0_18px_rgba(229,57,43,0.45)]"
                  >
                    {HERO_WORDS[wordIdx]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>

            <div className="mt-5 flex items-center gap-4">
              <Link
                to={primaryHref}
                className="px-6 min-h-[44px] rounded-md bg-volt text-white font-semibold text-xs uppercase tracking-wider inline-flex items-center justify-center shadow-[0_6px_22px_rgba(229,57,43,0.35)] active:scale-[0.97] transition"
              >
                {user ? 'Go to Today' : 'Start Training'}
              </Link>

              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="w-3 h-3 fill-amber-400" />
                  ))}
                </div>
                <span className="text-[10px] text-zinc-400">50K+ Logs</span>
              </div>
            </div>

            {/* 3-Column Hero Stats */}
            <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-white/[0.07]">
              <div>
                <div className="font-display text-2xl font-extrabold tabular-nums">50K+</div>
                <div className="text-[11px] text-zinc-500">Meals Scanned</div>
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold tabular-nums">1.8g</div>
                <div className="text-[11px] text-zinc-500">Protein / kg</div>
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold tabular-nums">98%</div>
                <div className="text-[11px] text-zinc-500">TDEE Precision</div>
              </div>
            </div>

            {/* Hero Athlete Studio Visual */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14, duration: 0.45 }}
              className="relative mt-5 rounded-lg overflow-hidden bg-gradient-to-b from-surface/70 to-obsidian border border-white/[0.08] h-[230px] flex items-end justify-end p-4"
            >
              <StudioImage
                src="/images/istockphoto-610576810-612x612.jpg"
                alt="FitTrack Athlete"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent" />
              <div className="relative z-10 text-right">
                <div className="font-display text-xl font-extrabold uppercase leading-[0.98]">
                  BUILD YOUR
                  <br />
                  ULTIMATE BODY
                  <br />
                  <span className="text-volt">WITH SMART</span>
                  <br />
                  TRAINING
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Satisfaction + 4 Interactive Feature Rows + Proven Results */}
        <section className="px-5 py-7 space-y-4 border-b border-white/[0.07]">
          <div className="p-4 rounded-lg bg-card border border-white/[0.08]">
            <div className="font-display text-3xl font-extrabold tabular-nums">96%</div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              Faster daily logging with photo nutrition AI
            </div>
          </div>

          <div className="space-y-2">
            {FEATURE_ROWS.map((row) => {
              const Icon = row.icon;
              const isOpen = openRow === row.id;
              return (
                <div
                  key={row.id}
                  className="rounded-lg bg-card border border-white/[0.08] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenRow(isOpen ? '' : row.id)}
                    className="w-full min-h-[48px] px-4 flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-md bg-volt/15 flex items-center justify-center text-volt">
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="font-display text-sm font-bold uppercase tracking-wide">
                        {row.title}
                      </span>
                    </div>
                    <ArrowUpRight
                      className={`w-4 h-4 transition-transform ${
                        isOpen ? 'rotate-45 text-volt' : 'text-zinc-500'
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="px-4 pb-3.5 text-xs text-zinc-400 leading-relaxed"
                      >
                        {row.detail}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Proven Results Banner */}
          <div className="relative rounded-lg overflow-hidden bg-card border border-white/[0.08] min-h-[168px] flex items-center justify-end p-5">
            <StudioImage
              src="/images/istockphoto-1493959975-612x612.jpg"
              alt="Proven Results"
              className="absolute inset-0 w-full h-full object-cover object-left opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-obsidian via-obsidian/75 to-transparent" />
            <div className="relative z-10 text-right max-w-[230px]">
              <h2 className="font-display text-2xl font-extrabold uppercase leading-[0.98]">
                PROVEN RESULTS
                <br />
                POWERED BY <span className="text-volt">SMART</span>
                <br />
                TRAINING REAL PEOPLE
                <br />
                REAL <span className="text-volt">RESULTS.</span>
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-lg bg-card border border-white/[0.08]">
              <div className="font-display text-3xl font-extrabold tabular-nums">3.5x</div>
              <div className="text-[11px] text-zinc-500 mt-1">
                Faster progress with AI-optimized macros.
              </div>
            </div>
            <div className="p-4 rounded-lg bg-card border border-white/[0.08]">
              <div className="font-display text-3xl font-extrabold tabular-nums">95K+</div>
              <div className="text-[11px] text-zinc-500 mt-1">
                Active meals & sets tracked daily.
              </div>
            </div>
          </div>
        </section>

        {/* Programs Intro + Choose Your Smart Training Plan */}
        <section className="px-5 py-7 space-y-5 border-b border-white/[0.07]">
          <div className="flex items-start justify-between gap-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-white/10 text-[11px] font-medium text-zinc-300 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Programs
            </div>
            <h2 className="font-display text-2xl font-extrabold uppercase leading-[0.98] text-right">
              TRAIN WITH THE RIGHT{' '}
              <span className="text-volt">PROGRAMS</span> BUILT FOR YOU
            </h2>
          </div>

          <div className="text-center pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-white/10 text-[11px] font-medium text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Goals
            </div>
            <h3 className="font-display text-2xl font-extrabold uppercase mt-2">
              CHOOSE YOUR SMART
              <br />
              <span className="text-volt">TRAINING PLAN</span>
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`p-4 rounded-lg border flex flex-col justify-between text-center ${
                  plan.featured
                    ? 'bg-gradient-to-b from-[#3A0E0C] via-[#1B0909] to-card border-volt/35'
                    : 'bg-card border-white/[0.08]'
                }`}
              >
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-volt">
                    {plan.tag}
                  </div>
                  <div className="font-display text-lg font-extrabold uppercase mt-1.5">
                    {plan.name}
                  </div>
                  <Link
                    to={primaryHref}
                    className={`mt-3 w-full min-h-[36px] rounded-md text-[11px] font-bold uppercase tracking-wider flex items-center justify-center ${
                      plan.featured
                        ? 'bg-volt text-white'
                        : 'bg-surface text-zinc-200 border border-white/10'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                  <p className="text-[11px] text-zinc-400 mt-3 leading-relaxed">
                    {plan.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Transformation Sprint Card + Giant Wordmark Footer */}
        <section className="px-5 pt-7 pb-8 space-y-4">
          <div className="p-4 rounded-lg bg-card border border-white/[0.08]">
            <div className="font-display text-base font-extrabold uppercase">
              FIT<span className="text-volt">TRACK</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed mt-2">
              &ldquo;FitTrack completely changed how I log Indian home meals and gym sessions. Snapping a plate takes 10 seconds and the Coach keeps my cut locked in.&rdquo;
            </p>
          </div>

          <div className="relative rounded-lg overflow-hidden bg-card border border-white/[0.08] min-h-[156px] flex items-center justify-end p-5">
            <StudioImage
              src="/images/istockphoto-610576810-612x612.jpg"
              alt="Real Transformation"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-obsidian via-obsidian/70 to-transparent" />
            <div className="relative z-10 text-right">
              <div className="font-display text-xl font-extrabold uppercase leading-[0.98]">
                <span className="text-volt">REAL</span>
                <br />
                TRANSFORMA
                <br />
                TIONS START
                <br />
                WITH <span className="text-volt">SMART</span>
                <br />
                TRAINING
              </div>
            </div>
          </div>

          <div className="pt-4 pb-6 safe-bottom text-center">
            <div className="font-display text-[64px] font-extrabold uppercase tracking-tight leading-none select-none">
              FIT<span className="text-volt">TRACK</span>
            </div>
          </div>
        </section>
      </div>
    </MobileShell>
  );
}
