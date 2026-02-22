import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('supabase') ? { rejectUnauthorized: false } : undefined,
});

const SCHEMA = 'giftlist';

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
  // Таблицы в своей схеме, чтобы не конфликтовать с Supabase (users с uuid и т.д.)
  const tables = ['users', 'lists', 'items', 'reservations', 'contributions'];
  for (const t of tables) {
    const re = new RegExp(`\\b${t}\\b`, 'gi');
    out = out.replace(re, `${SCHEMA}.${t}`);
  }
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
    await client.query(`CREATE SCHEMA IF NOT EXISTS ${SCHEMA}`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS ${SCHEMA}.users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at BIGINT NOT NULL
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS ${SCHEMA}.lists (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES ${SCHEMA}.users(id),
        title TEXT NOT NULL,
        occasion TEXT,
        share_id TEXT UNIQUE NOT NULL,
        created_at BIGINT NOT NULL
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS ${SCHEMA}.items (
        id TEXT PRIMARY KEY,
        list_id TEXT NOT NULL REFERENCES ${SCHEMA}.lists(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        url TEXT,
        price REAL,
        image_url TEXT,
        created_at BIGINT NOT NULL
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS ${SCHEMA}.reservations (
        id TEXT PRIMARY KEY,
        item_id TEXT NOT NULL REFERENCES ${SCHEMA}.items(id) ON DELETE CASCADE,
        user_id TEXT REFERENCES ${SCHEMA}.users(id),
        guest_name TEXT,
        created_at BIGINT NOT NULL,
        UNIQUE(item_id)
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS ${SCHEMA}.contributions (
        id TEXT PRIMARY KEY,
        item_id TEXT NOT NULL REFERENCES ${SCHEMA}.items(id) ON DELETE CASCADE,
        user_id TEXT REFERENCES ${SCHEMA}.users(id),
        guest_name TEXT,
        amount REAL NOT NULL,
        created_at BIGINT NOT NULL
      );
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_lists_user_id ON ${SCHEMA}.lists(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_lists_share_id ON ${SCHEMA}.lists(share_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_items_list_id ON ${SCHEMA}.items(list_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_reservations_item_id ON ${SCHEMA}.reservations(item_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_contributions_item_id ON ${SCHEMA}.contributions(item_id)`);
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
