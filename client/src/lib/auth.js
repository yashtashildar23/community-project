import { read, write, remove } from './storage';

const KEY = 'auth';
const AUTH_EVENT = 'mindline:auth-change';

function notify() {
  window.dispatchEvent(new Event(AUTH_EVENT));
}

/**
 * Local-only profile/session for this device.
 * No credentials are sent to any server.
 */
export function getSession() {
  const session = read(KEY, null);
  if (!session || typeof session !== 'object') return null;
  if (!session.email) return null;
  return session;
}

export function login({ name, email, password }) {
  const session = {
    name: String(name || '').trim(),
    email: String(email || '').trim().toLowerCase(),
    // Stored locally only so the user can sign back in on this device.
    password: String(password || ''),
    signedInAt: new Date().toISOString(),
  };
  write(KEY, session);
  notify();
  return session;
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

