import { Router } from 'express';
import { all, insert, update, id } from '../db.js';
import { requireAuth } from './auth.js';

const router = Router();

// Create an order (public — this is checkout)
router.post('/', (req, res) => {
  const b = req.body || {};
  const items = Array.isArray(b.items) ? b.items : [];
  if (!items.length) return res.status(400).json({ error: 'Количката е празна.' });
  if (!b.customer || !b.customer.name || !b.customer.phone) {
    return res.status(400).json({ error: 'Име и телефон са задължителни.' });
  }
  const total = items.reduce((sum, i) => sum + Number(i.price) * Number(i.qty), 0);
  const order = {
    id: id(),
    number: 'AQ-' + Date.now().toString().slice(-6),
    items,
    customer: b.customer,
    note: b.note || '',
    shipping: b.shipping || 0,
    total: total + Number(b.shipping || 0),
    status: 'new',
    createdAt: new Date().toISOString()
  };
  res.status(201).json(insert('orders', order));
});

// Admin: list orders (newest first)
router.get('/', requireAuth, (_req, res) => {
  const items = [...all('orders')].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(items);
});

// Admin: update status
router.put('/:id', requireAuth, (req, res) => {
  const updated = update('orders', req.params.id, { status: req.body.status });
  if (!updated) return res.status(404).json({ error: 'Поръчката не е намерена.' });
  res.json(updated);
});

export default router;
