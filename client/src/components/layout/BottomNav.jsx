import { NavLink, useLocation } from 'react-router-dom';
import { Flame, Dumbbell, Plus, MessageSquare, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

const LEFT_TABS = [
  { to: '/today', label: 'Today', icon: Flame },
  { to: '/workout', label: 'Workout', icon: Dumbbell },
];

const RIGHT_TABS = [
  { to: '/coach', label: 'Coach', icon: MessageSquare },
  { to: '/stats', label: 'Stats', icon: BarChart3 },
];

export default function BottomNav() {
  const location = useLocation();

  const renderTab = (tab) => {
    const Icon = tab.icon;
    const active = location.pathname === tab.to;
    return (
      <NavLink
        key={tab.to}
        to={tab.to}
        className="relative flex flex-col items-center justify-center min-w-[56px] min-h-[48px] text-[11px] font-medium transition-colors"
      >
        <Icon
          className={`w-5 h-5 mb-1 transition-colors ${
            active ? 'text-volt' : 'text-zinc-500'
          }`}
          strokeWidth={active ? 2.4 : 1.9}
        />
        <span className={active ? 'text-volt font-semibold' : 'text-zinc-500'}>
          {tab.label}
        </span>
        {active && (
          <motion.div
            layoutId="nav-indicator"
            className="absolute -top-0.5 w-5 h-0.5 rounded-full bg-volt"
          />
        )}
      </NavLink>
    );
  };

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-40 bg-obsidian/90 backdrop-blur-xl border-t border-white/[0.08] px-3 pt-1.5 safe-bottom">
      <div className="flex items-center justify-around">
        {LEFT_TABS.map(renderTab)}

        <NavLink
          to="/add-meal"
          aria-label="Log meal"
          className="relative -top-3 flex items-center justify-center w-14 h-14 rounded-2xl bg-volt text-white shadow-[0_6px_24px_rgba(255,59,48,0.38)] active:scale-90 transition-transform"
        >
          <Plus className="w-7 h-7" strokeWidth={2.75} />
        </NavLink>

        {RIGHT_TABS.map(renderTab)}
      </div>
    </nav>
  );
}
