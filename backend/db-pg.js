import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('supabase') ? { rejectUnauthorized: false } : undefined,
});

const TO_SNAKE = {
  passwordHash: 'password_hash',
  createdAt: 'created_at',
  userId: 'user_id',
  shareId: 'share_id',
  listId: 'list_id',
  imageUrl: 'image_url',
  itemId: 'item_id',
  guestName: 'guest_name',
};
const TO_CAMEL = {};
for (const [k, v] of Object.entries(TO_SNAKE)) TO_CAMEL[v] = k;

function sqlToPg(sql) {
  let out = sql;
  for (const [camel, snake] of Object.entries(TO_SNAKE)) {
    const re = new RegExp(`\\b${camel}\\b`, 'g');
    out = out.replace(re, snake);
  }
  let i = 0;
  return out.replace(/\?/g, () => `$${++i}`);
}

function mapRow(row) {
  if (!row) return row;
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    out[TO_CAMEL[k] ?? k] = v;
  }
  return out;
}

export async function init() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at BIGINT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS lists (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id),
        title TEXT NOT NULL,
        occasion TEXT,
        share_id TEXT UNIQUE NOT NULL,
        created_at BIGINT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS items (
        id TEXT PRIMARY KEY,
        list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        url TEXT,
        price REAL,
        image_url TEXT,
        created_at BIGINT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS reservations (
        id TEXT PRIMARY KEY,
        item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
        user_id TEXT REFERENCES users(id),
        guest_name TEXT,
        created_at BIGINT NOT NULL,
        UNIQUE(item_id)
      );
      CREATE TABLE IF NOT EXISTS contributions (
        id TEXT PRIMARY KEY,
        item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
        user_id TEXT REFERENCES users(id),
        guest_name TEXT,
        amount REAL NOT NULL,
        created_at BIGINT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_lists_user_id ON lists(user_id);
      CREATE INDEX IF NOT EXISTS idx_lists_share_id ON lists(share_id);
      CREATE INDEX IF NOT EXISTS idx_items_list_id ON items(list_id);
      CREATE INDEX IF NOT EXISTS idx_reservations_item_id ON reservations(item_id);
      CREATE INDEX IF NOT EXISTS idx_contributions_item_id ON contributions(item_id);
    `);
  } finally {
    client.release();
  }
}

export function get(sql, params = []) {
  return pool.query(sqlToPg(sql), params).then((r) => mapRow(r.rows[0] ?? null));
}

export function run(sql, params = []) {
  return pool.query(sqlToPg(sql), params);
}

export function all(sql, params = []) {
  return pool.query(sqlToPg(sql), params).then((r) => r.rows.map(mapRow));
}
