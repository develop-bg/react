// Minimal file-based JSON "database".
// Zero native dependencies => installs & runs everywhere.
// Structured so you can later swap this single file for Postgres/Mongo
// without touching the route handlers.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seed } from './data/seed.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, 'data');
const DB_FILE = join(DATA_DIR, 'db.json');

function load() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(DB_FILE)) {
    writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
    return structuredClone(seed);
  }
  try {
    return JSON.parse(readFileSync(DB_FILE, 'utf-8'));
  } catch {
    // Corrupt file -> reset from seed
    writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
    return structuredClone(seed);
  }
}

let db = load();

function persist() {
  writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// Generic collection helpers ------------------------------------------------
export const id = () => globalThis.crypto.randomUUID();

export function all(collection) {
  return db[collection] || [];
}

export function find(collection, predicate) {
  return (db[collection] || []).find(predicate);
}

export function filter(collection, predicate) {
  return (db[collection] || []).filter(predicate);
}

export function insert(collection, doc) {
  if (!db[collection]) db[collection] = [];
  db[collection].push(doc);
  persist();
  return doc;
}

export function update(collection, matchId, patch) {
  const list = db[collection] || [];
  const idx = list.findIndex((d) => d.id === matchId);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch, id: matchId };
  persist();
  return list[idx];
}

export function remove(collection, matchId) {
  const list = db[collection] || [];
  const idx = list.findIndex((d) => d.id === matchId);
  if (idx === -1) return false;
  list.splice(idx, 1);
  persist();
  return true;
}

// Allow a manual reset back to the seed (used by an admin button / script)
export function resetToSeed() {
  db = structuredClone(seed);
  persist();
  return db;
}

// Singleton object helpers (for settings / seo / store which are objects, not arrays)
export function getObject(name) {
  return db[name] || {};
}
export function setObject(name, patch) {
  db[name] = { ...(db[name] || {}), ...patch };
  persist();
  return db[name];
}
