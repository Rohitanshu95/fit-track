import { NavLink } from 'react-router-dom';
import { CalendarDays, Camera, Dumbbell, BarChart3 } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Today', icon: CalendarDays },
  { to: '/log-meal', label: 'Log Meal', icon: Camera },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/weekly', label: 'Weekly', icon: BarChart3 },
];

export default function BottomNav() {
  return (
    <nav
      aria-label="Primary navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '480px',
        height: 'var(--nav-height)',
        backgroundColor: 'var(--bg-surface)',
        borderTop: '1px solid #334155',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
      }}
    >
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          style={({ isActive }) => ({
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            textDecoration: 'none',
            fontSize: '12px',
            padding: '8px 12px',
            color: isActive ? 'var(--accent)' : 'var(--text-muted)',
          })}
        >
          <Icon size={22} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
