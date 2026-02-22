import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DATABASE_PATH || join(__dirname, 'giftlist.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    passwordHash TEXT NOT NULL,
    createdAt INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL REFERENCES users(id),
    title TEXT NOT NULL,
    occasion TEXT,
    shareId TEXT UNIQUE NOT NULL,
    createdAt INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    listId TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    url TEXT,
    price REAL,
    imageUrl TEXT,
    createdAt INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reservations (
    id TEXT PRIMARY KEY,
    itemId TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    userId TEXT REFERENCES users(id),
    guestName TEXT,
    createdAt INTEGER NOT NULL,
    UNIQUE(itemId)
  );
  CREATE TABLE IF NOT EXISTS contributions (
    id TEXT PRIMARY KEY,
    itemId TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    userId TEXT REFERENCES users(id),
    guestName TEXT,
    amount REAL NOT NULL,
    createdAt INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_lists_userId ON lists(userId);
  CREATE INDEX IF NOT EXISTS idx_lists_shareId ON lists(shareId);
  CREATE INDEX IF NOT EXISTS idx_items_listId ON items(listId);
  CREATE INDEX IF NOT EXISTS idx_reservations_itemId ON reservations(itemId);
  CREATE INDEX IF NOT EXISTS idx_contributions_itemId ON contributions(itemId);
`);

export async function init() {}

export function get(sql, params = []) {
  return Promise.resolve(db.prepare(sql).get(...params));
}

export function run(sql, params = []) {
  return Promise.resolve(db.prepare(sql).run(...params));
}

export function all(sql, params = []) {
  return Promise.resolve(db.prepare(sql).all(...params));
}
