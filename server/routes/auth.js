import { Router } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { all, find, insert, update, getObject, setObject, id } from '../db.js';

const router = Router();

// ---- server secret for signing tokens (auto-generated once, stored in db so it survives restarts) ----
function secret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  let s = getObject('security').authSecret;
  if (!s) { s = crypto.randomBytes(32).toString('hex'); setObject('security', { authSecret: s }); }
  return s;
}
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', secret()).update(data).digest('base64url');

export function makeToken(user) {
  const payload = b64({ uid: user.id, role: user.role, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 }); // 30 days
  return payload + '.' + sign(payload);
}
function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (sign(payload) !== sig) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (data.exp < Date.now()) return null;
    return data;
  } catch { return null; }
}

export function currentUser(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  const data = verifyToken(token);
  if (!data) return null;
  const user = find('users', (u) => u.id === data.uid);
  return user || null;
}

export function requireAuth(req, res, next) {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ error: 'Не сте оторизирани.' });
  req.user = user;
  next();
}
export function requireAdmin(req, res, next) {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ error: 'Не сте оторизирани.' });
  if (user.role !== 'admin') return res.status(403).json({ error: 'Нужни са администраторски права.' });
  req.user = user;
  next();
}

const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, phone: u.phone || '', address: u.address || '', city: u.city || '' });

// ---- brute-force lockout (in-memory) ----
const fails = new Map(); // email -> { count, until }
function lockState(email) {
  const f = fails.get(email);
  if (f && f.until > Date.now()) return f;
  return null;
}
function recordFail(email) {
  const cfg = getObject('security');
  const max = cfg.maxLoginAttempts || 5;
  const lockMin = cfg.lockoutMinutes || 15;
  const f = fails.get(email) || { count: 0, until: 0 };
  f.count += 1;
  if (f.count >= max) { f.until = Date.now() + lockMin * 60000; f.count = 0; }
  fails.set(email, f);
}
function clearFail(email) { fails.delete(email); }

// ---- register (customer) ----
router.post('/register', (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Имейл и парола са задължителни.' });
  if (String(password).length < 6) return res.status(400).json({ error: 'Паролата трябва да е поне 6 знака.' });
  const exists = find('users', (u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (exists) return res.status(409).json({ error: 'Вече има акаунт с този имейл.' });
  const user = insert('users', {
    id: id(), email: String(email).toLowerCase(), name: name || '', role: 'customer',
    passwordHash: bcrypt.hashSync(String(password), 10), createdAt: new Date().toISOString()
  });
  res.status(201).json({ token: makeToken(user), user: publicUser(user) });
});

// ---- login ----
router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const key = String(email || '').toLowerCase();
  const locked = lockState(key);
  if (locked) return res.status(429).json({ error: 'Твърде много опити. Опитайте отново след няколко минути.' });
  const user = find('users', (u) => u.email.toLowerCase() === key);
  if (!user || !bcrypt.compareSync(String(password || ''), user.passwordHash)) {
    recordFail(key);
    return res.status(401).json({ error: 'Грешен имейл или парола.' });
  }
  clearFail(key);
  res.json({ token: makeToken(user), user: publicUser(user) });
});

// ---- who am I ----
router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

// ---- update my own profile ----
router.put('/me', requireAuth, (req, res) => {
  const b = req.body || {};
  const patch = { name: b.name, phone: b.phone, address: b.address, city: b.city };
  if (b.password) { if (String(b.password).length < 6) return res.status(400).json({ error: 'Паролата трябва да е поне 6 знака.' }); patch.passwordHash = bcrypt.hashSync(String(b.password), 10); }
  const updated = update('users', req.user.id, patch);
  res.json({ user: publicUser(updated) });
});

router.post('/logout', (_req, res) => res.json({ ok: true })); // stateless tokens — client just drops it

export { publicUser };
export default router;
