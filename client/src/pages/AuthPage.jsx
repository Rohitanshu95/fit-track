import { useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '../config/firebase.js';

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section style={{ paddingTop: '32px' }}>
      <h1 style={{ margin: 0, fontSize: '28px' }}>FitTrack</h1>
      <p style={{ color: 'var(--text-muted)', marginTop: '6px', marginBottom: '24px' }}>
        Snap your meals, track macros, and log gym workouts day by day.
      </p>

      <form onSubmit={handleSubmit} className="card">
        <h2 style={{ marginTop: 0, fontSize: '18px' }}>
          {isSignUp ? 'Create Account' : 'Sign In'}
        </h2>

        <div style={{ marginBottom: '12px' }}>
          <label className="label" htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label className="label" htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
          />
        </div>

        {error && (
          <p style={{ color: 'var(--danger)', fontSize: '13px', marginTop: 0 }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%' }}
          disabled={submitting}
        >
          {submitting ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Sign In'}
        </button>

        <button
          type="button"
          className="btn"
          style={{ width: '100%', marginTop: '10px', backgroundColor: 'transparent', color: 'var(--text-muted)' }}
          onClick={() => {
            setIsSignUp((prev) => !prev);
            setError('');
          }}
        >
          {isSignUp ? 'Already have an account? Sign In' : 'New here? Create an account'}
        </button>
      </form>
    </section>
  );
}
