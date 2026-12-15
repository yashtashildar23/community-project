const crypto = require('node:crypto');
const { findUserByEmail, createUser, getUserById } = require('../config/sqlite');

const SECRET = process.env.AUTH_SECRET || 'mindline-local-dev-secret';

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function makeToken(user) {
  const payload = Buffer.from(
    JSON.stringify({ id: user.id, email: user.email, iat: Date.now() })
  ).toString('base64url');
  const signature = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.created_at,
    token: makeToken(user),
  };
}

function validCredentials(req, res) {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (!cleanEmail || !cleanEmail.includes('@')) {
    res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    return null;
  }
  if (String(password || '').length < 6) {
    res.status(400).json({ success: false, error: 'Password must be at least 6 characters.' });
    return null;
  }

  return { email: cleanEmail, password: String(password) };
}

function register(req, res) {
  const credentials = validCredentials(req, res);
  if (!credentials) return;

  if (findUserByEmail(credentials.email)) {
    return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const user = createUser({
    name: String(req.body.name || '').trim(),
    email: credentials.email,
    passwordHash: hashPassword(credentials.password, salt),
    passwordSalt: salt,
  });

  return res.status(201).json({ success: true, data: publicUser(user) });
}

function login(req, res) {
  const credentials = validCredentials(req, res);
  if (!credentials) return;

  const user = findUserByEmail(credentials.email);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Incorrect email or password.' });
  }

  const candidate = hashPassword(credentials.password, user.password_salt);
  const stored = user.password_hash;
  const matches =
    candidate.length === stored.length &&
    crypto.timingSafeEqual(Buffer.from(candidate, 'hex'), Buffer.from(stored, 'hex'));

  if (!matches) {
    return res.status(401).json({ success: false, error: 'Incorrect email or password.' });
  }

  return res.status(200).json({ success: true, data: publicUser(user) });
}

function me(req, res) {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const [payload, signature] = token.split('.');

  if (!payload || !signature) {
    return res.status(401).json({ success: false, error: 'Missing or invalid token.' });
  }

  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  const valid =
    signature.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  if (!valid) {
    return res.status(401).json({ success: false, error: 'Invalid token.' });
  }

  let decoded;
  try {
    decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid token.' });
  }

  const user = getUserById(Number(decoded.id));
  if (!user) {
    return res.status(401).json({ success: false, error: 'Account not found.' });
  }

  return res.status(200).json({
    success: true,
    data: { id: user.id, name: user.name, email: user.email, createdAt: user.created_at },
  });
}

module.exports = { register, login, me };
