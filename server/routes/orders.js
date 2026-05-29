import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { all, find, insert, update, id } from '../db.js';
import { requireAuth, requireAdmin, currentUser, makeToken, publicUser } from './auth.js';
import { verifyCaptcha } from '../security.js';
import { emailOrderCreated, emailStatusChanged } from '../email.js';

const router = Router();

// Order status pipeline (editable list shown in admin)
export const ORDER_STATUSES = ['new', 'processing', 'shipped', 'completed', 'cancelled'];

// Create an order (public checkout). Captcha applied automatically only if configured.
router.post('/', verifyCaptcha('order'), (req, res) => {
  const b = req.body || {};
  const items = Array.isArray(b.items) ? b.items : [];
  if (!items.length) return res.status(400).json({ error: 'Количката е празна.' });
  if (!b.customer || !b.customer.name || !b.customer.phone) {
    return res.status(400).json({ error: 'Име и телефон са задължителни.' });
  }
  const total = items.reduce((sum, i) => sum + Number(i.price) * Number(i.qty), 0);

  // Link to a logged-in user, or auto-create/attach a customer account by email (WooCommerce-style)
  let userId = null;
  let createdAccount = null;
  const loggedIn = currentUser(req);
  const email = (b.customer.email || '').toLowerCase();

  if (loggedIn) {
    userId = loggedIn.id;
  } else if (email) {
    const existing = find('users', (u) => u.email.toLowerCase() === email);
    if (existing) {
      userId = existing.id;
    } else if (b.createAccount && b.password) {
      const u = insert('users', {
        id: id(), email, name: b.customer.name || '', role: 'customer',
        phone: b.customer.phone || '', city: b.customer.city || '', address: b.customer.address || '',
        passwordHash: bcrypt.hashSync(String(b.password), 10), createdAt: new Date().toISOString()
      });
      userId = u.id;
      createdAccount = { token: makeToken(u), user: publicUser(u) };
    } else {
      // Create a "guest" account record (no password yet) so order history links by email.
      const u = insert('users', {
        id: id(), email, name: b.customer.name || '', role: 'customer',
        phone: b.customer.phone || '', city: b.customer.city || '', address: b.customer.address || '',
        passwordHash: '', pendingPassword: true, createdAt: new Date().toISOString()
      });
      userId = u.id;
    }
  }

  const order = insert('orders', {
    id: id(),
    number: 'AQ-' + Date.now().toString().slice(-6),
    items, customer: b.customer, note: b.note || '',
    shipping: b.shipping || 0, payment: b.customer.payment || '',
    total: total + Number(b.shipping || 0),
    userId, email,
    status: 'new', createdAt: new Date().toISOString()
  });

  emailOrderCreated(order).catch(() => {}); // best-effort confirmation + owner notification
  res.status(201).json({ ...order, account: createdAccount });
});

// List orders — admin sees all; a customer sees only their own
router.get('/', requireAuth, (req, res) => {
  let items = [...all('orders')];
  if (req.user.role !== 'admin') {
    items = items.filter((o) => o.userId === req.user.id || (o.email && o.email === req.user.email.toLowerCase()));
  }
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(items);
});

// Single order — admin or the owning customer
router.get('/:id', requireAuth, (req, res) => {
  const o = find('orders', (x) => x.id === req.params.id || x.number === req.params.id);
  if (!o) return res.status(404).json({ error: 'Поръчката не е намерена.' });
  if (req.user.role !== 'admin' && o.userId !== req.user.id && o.email !== req.user.email.toLowerCase())
    return res.status(403).json({ error: 'Нямате достъп до тази поръчка.' });
  res.json(o);
});

// Update status — admin only (email-on-status-change will hook in here in the email phase)
router.put('/:id', requireAdmin, (req, res) => {
  const status = req.body.status;
  if (status && !ORDER_STATUSES.includes(status)) return res.status(400).json({ error: 'Невалиден статус.' });
  const updated = update('orders', req.params.id, { status });
  if (!updated) return res.status(404).json({ error: 'Поръчката не е намерена.' });
  if (status) emailStatusChanged(updated).catch(() => {});
  res.json(updated);
});

router.get('/meta/statuses', (_req, res) => res.json(ORDER_STATUSES));

export default router;
