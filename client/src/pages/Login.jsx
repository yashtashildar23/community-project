import { useState } from 'react';
import { LogIn, UserPlus, LogOut, UserRound, ShieldCheck, ArrowRight } from 'lucide-react';
import { navigate } from '../lib/router';
import { getSession, login as loginUser, register as registerUser, logout } from '../lib/auth';

function Field({ id, label, type = 'text', value, onChange, autoComplete, required = false, placeholder }) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-1.5 block text-sm font-bold text-ink">
        {label} {required ? <span className="text-danger">*</span> : <span className="font-medium text-muted">(optional)</span>}
      </span>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-ink placeholder:text-muted/70"
      />
    </label>
  );
}

export default function Login() {
  const [session, setSession] = useState(() => getSession());
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  function switchMode(next) {
    setMode(next);
    setError('');
    setStatus('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setStatus('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Please use a password with at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      const next =
        mode === 'register'
          ? await registerUser({ name, email: cleanEmail, password })
          : await loginUser({ email: cleanEmail, password });
      setSession(next);
      setPassword('');
      setStatus(
        next.mode === 'database'
          ? 'Your account is saved in the database.'
          : 'Database is offline — profile saved on this device only.'
      );
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function handleLogout() {
    logout();
    setSession(null);
    setMode('login');
    setName('');
    setEmail('');
    setPassword('');
    setError('');
    setStatus('You have been signed out.');
  }

  if (session) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-accent">
            <UserRound size={16} aria-hidden="true" /> {session.mode === 'database' ? 'Account' : 'Local profile'}
          </p>
          <h1 className="section-title">You're signed in</h1>
          <p className="mt-2 text-muted">
            {session.mode === 'database'
              ? 'Your account is stored in the app database.'
              : 'The database is not reachable, so this profile is stored only on this device.'}
          </p>
        </div>

        <div className="card space-y-4">
          <div>
            <p className="text-sm font-bold text-muted">Name</p>
            <p className="text-lg font-semibold text-ink">{session.name || 'Not set'}</p>
          </div>
          <div>
            <p className="text-sm font-bold text-muted">Email</p>
            <p className="break-all text-lg font-semibold text-ink">{session.email}</p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={() => navigate('/')} className="btn-primary">
              Go to home <ArrowRight size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={handleLogout} className="btn-secondary">
              <LogOut size={18} aria-hidden="true" /> Sign out
            </button>
          </div>
          {status ? <p className="text-sm font-medium text-accent" role="status">{status}</p> : null}
        </div>

        <div className="card flex items-start gap-3">
          <ShieldCheck size={24} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <h2 className="font-bold text-ink">Privacy note</h2>
            <p className="mt-1 text-sm text-muted">
              Mood entries and bookmarks always stay on this device only. The optional account stores
              only your name, email, and hashed password — never your mood data.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-accent">
          {mode === 'register' ? <UserPlus size={16} aria-hidden="true" /> : <LogIn size={16} aria-hidden="true" />}
          {mode === 'register' ? 'Create account' : 'Welcome back'}
        </p>
        <h1 className="section-title">
          {mode === 'register' ? 'Create your MindLine account' : 'Sign in to MindLine'}
        </h1>
        <p className="mt-2 text-muted">
          {mode === 'register'
            ? 'Your details are saved in the local database. Passwords are hashed, never stored as plain text.'
            : 'Sign in with the account you created. Working offline? You can still use a local profile.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4" noValidate>
        {mode === 'register' ? (
          <Field
            id="name"
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            placeholder="How should we call you?"
          />
        ) : null}
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
          placeholder="you@example.com"
        />
        <Field
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          required
          placeholder="At least 6 characters"
        />

        {error ? (
          <p className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger" role="alert">
            {error}
          </p>
        ) : null}
        {status ? <p className="text-sm font-medium text-accent" role="status">{status}</p> : null}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button type="submit" className="btn-primary" disabled={busy}>
            {mode === 'register' ? <UserPlus size={18} aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
            {busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'}
          </button>
          <button type="button" onClick={() => navigate('/')} className="btn-secondary">
            Continue as guest
          </button>
        </div>

        <button
          type="button"
          onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
          className="text-sm font-bold text-accent hover:underline"
        >
          {mode === 'login' ? "Don't have an account? Create one" : 'Already have an account? Sign in'}
        </button>
      </form>

      <div className="card flex items-start gap-3">
        <ShieldCheck size={24} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
        <div>
          <h2 className="font-bold text-ink">Why is this optional?</h2>
          <p className="mt-1 text-sm text-muted">
            Helplines, calming tools, screeners, mood tracking, and the library work without an
            account. Signing in is only for keeping your profile.
          </p>
        </div>
      </div>
    </div>
  );
}
