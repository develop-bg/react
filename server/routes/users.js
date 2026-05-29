import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { all, find, insert, update, remove, id } from '../db.js';
import { requireAdmin } from './auth.js';

const router = Router();
const pub = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, phone: u.phone || '', city: u.city || '', createdAt: u.createdAt });

router.get('/', requireAdmin, (_req, res) => {
  res.json(all('users').map(pub).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')));
});

router.post('/', requireAdmin, (req, res) => {
  const { email, password, name, role } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Имейл и парола са задължителни.' });
  if (find('users', (u) => u.email.toLowerCase() === String(email).toLowerCase()))
    return res.status(409).json({ error: 'Вече има акаунт с този имейл.' });
  const user = insert('users', {
    id: id(), email: String(email).toLowerCase(), name: name || '',
    role: role === 'admin' ? 'admin' : 'customer',
    passwordHash: bcrypt.hashSync(String(password), 10), createdAt: new Date().toISOString()
  });
  res.status(201).json(pub(user));
});

router.put('/:id', requireAdmin, (req, res) => {
  const b = req.body || {};
  const patch = {};
  if (b.name != null) patch.name = b.name;
  if (b.role) patch.role = b.role === 'admin' ? 'admin' : 'customer';
  if (b.password) patch.passwordHash = bcrypt.hashSync(String(b.password), 10);
  const updated = update('users', req.params.id, patch);
  if (!updated) return res.status(404).json({ error: 'Потребителят не е намерен.' });
  res.json(pub(updated));
});

router.delete('/:id', requireAdmin, (req, res) => {
  if (req.user.id === req.params.id) return res.status(400).json({ error: 'Не можете да изтриете собствения си акаунт.' });
  const admins = all('users').filter((u) => u.role === 'admin');
  const target = find('users', (u) => u.id === req.params.id);
  if (target && target.role === 'admin' && admins.length <= 1) return res.status(400).json({ error: 'Трябва да остане поне един администратор.' });
  if (!remove('users', req.params.id)) return res.status(404).json({ error: 'Потребителят не е намерен.' });
  res.json({ ok: true });
});

export default router;
