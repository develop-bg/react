import { Router } from 'express';
import { all } from '../db.js';

const router = Router();

// Very small token store. For a foundation this is enough; swap for JWT later.
const tokens = new Set();

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (token && tokens.has(token)) return next();
  return res.status(401).json({ error: 'Не сте оторизирани.' });
}

router.post('/login', (req, res) => {
  const { password } = req.body || {};
  const expected = (all('settings') || {}).adminPassword || 'admin';
  if (password !== expected) {
    return res.status(401).json({ error: 'Грешна парола.' });
  }
  const token = globalThis.crypto.randomUUID();
  tokens.add(token);
  res.json({ token });
});

router.post('/logout', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (token) tokens.delete(token);
  res.json({ ok: true });
});

export default router;
