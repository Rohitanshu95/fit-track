import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { DateProvider } from './context/DateContext.jsx';
import BottomNav from './components/BottomNav.jsx';
import TodayPage from './pages/TodayPage.jsx';
import LogMealPage from './pages/LogMealPage.jsx';
import WorkoutsPage from './pages/WorkoutsPage.jsx';
import WeeklyPage from './pages/WeeklyPage.jsx';
import AuthPage from './pages/AuthPage.jsx';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-shell" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading FitTrack...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app-shell">
        <main className="app-main" style={{ paddingBottom: '24px' }}>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="*" element={<Navigate to="/auth" replace />} />
          </Routes>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <main className="app-main">
        <Routes>
          <Route path="/" element={<TodayPage />} />
          <Route path="/log-meal" element={<LogMealPage />} />
          <Route path="/workouts" element={<WorkoutsPage />} />
          <Route path="/weekly" element={<WeeklyPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DateProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </DateProvider>
    </AuthProvider>
  );
}
