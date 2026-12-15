import { read, write, remove } from './storage';

const KEY = 'auth';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const AUTH_EVENT = 'mindline:auth-change';

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function notify() {
  window.dispatchEvent(new Event(AUTH_EVENT));
}

/**
 * Returns the signed-in profile, or null.
 * mode: 'database' when the API was reachable, 'local' for offline fallback.
 */
export function getSession() {
  const session = read(KEY, null);
  if (!session || typeof session !== 'object') return null;
  if (!session.email) return null;
  return session;
}

async function apiRequest(path, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      throw new ApiError(body?.error || 'Request failed.', response.status);
    }
    return body?.data || null;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Database server is unreachable.', 0);
  } finally {
    clearTimeout(timer);
  }
}

function saveSession(session) {
  write(KEY, session);
  notify();
  return session;
}

function localSession({ name, email, password }) {
  return {
    id: 'local',
    name: String(name || '').trim(),
    email: String(email || '').trim().toLowerCase(),
    password: String(password || ''),
    createdAt: new Date().toISOString(),
    mode: 'local',
  };
}

export async function register({ name, email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  try {
    const data = await apiRequest('/api/auth/register', { name, email: cleanEmail, password });
    return saveSession({ ...data, email: cleanEmail, mode: 'database' });
  } catch (error) {
    // Keep the app usable offline / when the API is not deployed.
    if (error.status === 0) return saveSession(localSession({ name, email: cleanEmail, password }));
    throw error;
  }
}

export async function login({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  try {
    const data = await apiRequest('/api/auth/login', { email: cleanEmail, password });
    return saveSession({ ...data, email: cleanEmail, mode: 'database' });
  } catch (error) {
    if (error.status === 0) return saveSession(localSession({ name: email.split('@')[0], email: cleanEmail, password }));
    throw error;
  }
}

export function logout() {
  remove(KEY);
  notify();
}

export function subscribeAuth(onChange) {
  window.addEventListener(AUTH_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(AUTH_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}
