// Data layer. Uses Postgres when DATABASE_URL is set (persistent, for production),
// otherwise a local JSON file (zero-config, for local dev).
//
// Strategy: the whole dataset is kept in memory and mirrored to the backing store.
// This keeps every route handler synchronous (no async refactor) while still being
// durable. On Postgres the dataset is stored as one JSONB blob (simple + safe for a
// single-instance shop). initDb() must be awaited once at startup before serving.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seed } from './data/seed.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, 'data');
const DB_FILE = join(DATA_DIR, 'db.json');

let db = null;
let pool = null;
let usingPg = false;

function loadFromFile() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(DB_FILE)) { writeFileSync(DB_FILE, JSON.stringify(seed, null, 2)); return structuredClone(seed); }
  try { return JSON.parse(readFileSync(DB_FILE, 'utf-8')); }
  catch { writeFileSync(DB_FILE, JSON.stringify(seed, null, 2)); return structuredClone(seed); }
}

async function writePg() {
  await pool.query(
    "INSERT INTO store_data (key, value) VALUES ('db', $1::jsonb) ON CONFLICT (key) DO UPDATE SET value = $1::jsonb",
    [JSON.stringify(db)]
  );
}

// Merge any new top-level keys from seed that don't exist yet (safe migrations on upgrade)
function applyMigrations() {
  let changed = false;
  for (const k of Object.keys(seed)) if (!(k in db)) { db[k] = structuredClone(seed[k]); changed = true; }
  return changed;
}

export async function initDb() {
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg');
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
    await pool.query('CREATE TABLE IF NOT EXISTS store_data (key text PRIMARY KEY, value jsonb)');
    const r = await pool.query("SELECT value FROM store_data WHERE key = 'db'");
    usingPg = true;
    if (r.rows.length) { db = r.rows[0].value; if (applyMigrations()) await writePg(); }
    else { db = structuredClone(seed); await writePg(); }
    console.log('  Database        →  Postgres (persistent)');
  } else {
    db = loadFromFile();
    console.log('  Database        →  local JSON file (server/data/db.json)');
  }
}

function persist() {
  if (usingPg) writePg().catch((e) => console.error('  DB write error:', e.message));
  else writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// Generic helpers (synchronous — operate on the in-memory dataset) ----------
export const id = () => globalThis.crypto.randomUUID();
export function all(collection) { return db[collection] || []; }
export function find(collection, predicate) { return (db[collection] || []).find(predicate); }
export function filter(collection, predicate) { return (db[collection] || []).filter(predicate); }

export function insert(collection, doc) {
  if (!db[collection]) db[collection] = [];
  db[collection].push(doc); persist(); return doc;
}
export function update(collection, matchId, patch) {
  const list = db[collection] || [];
  const idx = list.findIndex((d) => d.id === matchId);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch, id: matchId }; persist(); return list[idx];
}
export function remove(collection, matchId) {
  const list = db[collection] || [];
  const idx = list.findIndex((d) => d.id === matchId);
  if (idx === -1) return false;
  list.splice(idx, 1); persist(); return true;
}
export function resetToSeed() { db = structuredClone(seed); persist(); return db; }

// Singleton object helpers (settings / seo / store / security / email)
export function getObject(name) { return db[name] || {}; }
export function setObject(name, patch) { db[name] = { ...(db[name] || {}), ...patch }; persist(); return db[name]; }
