import { useState } from 'react';
import { LogIn, LogOut, UserRound, ShieldCheck, ArrowRight } from 'lucide-react';
import { navigate } from '../lib/router';
import { getSession, login, logout } from '../lib/auth';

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
  const [name, setName] = useState(session?.name || '');
  const [email, setEmail] = useState(session?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  function handleSubmit(event) {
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

    const next = login({ name, email: cleanEmail, password });
    setSession(next);
    setPassword('');
    setStatus('Your local profile is saved on this device.');
  }

  function handleLogout() {
    logout();
    setSession(null);
    setName('');
    setEmail('');
    setPassword('');
    setError('');
    setStatus('You have been signed out on this device.');
  }

  if (session) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-accent">
            <UserRound size={16} aria-hidden="true" /> Local profile
          </p>
          <h1 className="section-title">You're signed in</h1>
          <p className="mt-2 text-muted">
            This profile is stored only on this device. It is not sent to any server.
          </p>
        </div>

        <div className="card space-y-4">
          <div>
            <p className="text-sm font-bold text-muted">Name</p>
            <p className="text-lg font-semibold text-ink">{session.name || 'Not set'}</p>
          </div>
          <div>
            <p className="text-sm font-bold text-muted">Email</p>
            <p className="text-lg font-semibold text-ink">{session.email}</p>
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
              MindLine does not use a server account. Your profile, mood entries, bookmarks, and
              settings stay in this browser only. Clearing browser data will remove them.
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
          <LogIn size={16} aria-hidden="true" /> Optional local profile
        </p>
        <h1 className="section-title">Sign in to MindLine</h1>
        <p className="mt-2 text-muted">
          Create a local profile on this device. No account is created on a server, and no personal
          data is sent anywhere.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4" noValidate>
        <Field
          id="name"
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          placeholder="How should we call you?"
        />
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
          autoComplete="current-password"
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
          <button type="submit" className="btn-primary">
            <LogIn size={18} aria-hidden="true" /> Sign in
          </button>
          <button type="button" onClick={() => navigate('/')} className="btn-secondary">
            Continue as guest
          </button>
        </div>
      </form>

      <div className="card flex items-start gap-3">
        <ShieldCheck size={24} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
        <div>
          <h2 className="font-bold text-ink">Why is this optional?</h2>
          <p className="mt-1 text-sm text-muted">
            MindLine is designed for quick, private support. You can use helplines, calming tools,
            screeners, mood tracking, and the library without signing in.
          </p>
        </div>
      </div>
    </div>
  );
}
