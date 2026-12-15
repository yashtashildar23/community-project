const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { helplines, articles } = require('../data');

/**
 * Local SQLite database. Available out of the box on Node 22+ (tested on Node 26).
 * MongoDB is still used when MONGODB_URI is configured; SQLite is the local
 * database used otherwise.
 */
const dataDir = path.resolve(__dirname, '../../data');
fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(path.join(dataDir, 'mindline.sqlite'));

db.exec(`
  CREATE TABLE IF NOT EXISTS helplines (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

function seedCatalog() {
  const upsertHelpline = db.prepare(`
    INSERT INTO helplines (id, data) VALUES (?, ?)
    ON CONFLICT(id) DO UPDATE SET data = excluded.data
  `);
  const upsertArticle = db.prepare(`
    INSERT INTO articles (id, data) VALUES (?, ?)
    ON CONFLICT(id) DO UPDATE SET data = excluded.data
  `);

  for (const item of helplines) upsertHelpline.run(item.id, JSON.stringify(item));
  for (const item of articles) upsertArticle.run(item.id, JSON.stringify(item));
}

seedCatalog();

function parseRows(rows) {
  return rows.map((row) => JSON.parse(row.data));
}

function allHelplines() {
  return parseRows(db.prepare('SELECT data FROM helplines').all());
}

function allArticles() {
  return parseRows(db.prepare('SELECT data FROM articles').all());
}

function findUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).toLowerCase()) || null;
}

function createUser({ name, email, passwordHash, passwordSalt }) {
  const createdAt = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, password_salt, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(name, String(email).toLowerCase(), passwordHash, passwordSalt, createdAt);
  return getUserById(Number(result.lastInsertRowid));
}

function getUserById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) || null;
}

function stats() {
  return {
    helplines: Number(db.prepare('SELECT COUNT(*) AS n FROM helplines').get().n),
    articles: Number(db.prepare('SELECT COUNT(*) AS n FROM articles').get().n),
    users: Number(db.prepare('SELECT COUNT(*) AS n FROM users').get().n),
  };
}

module.exports = {
  db,
  allHelplines,
  allArticles,
  findUserByEmail,
  createUser,
  getUserById,
  stats,
};
