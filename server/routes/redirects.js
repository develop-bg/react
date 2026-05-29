import { Router } from 'express';
import { all, insert, update, remove, id } from '../db.js';
import { requireAdmin } from './auth.js';

const router = Router();

router.get('/', requireAdmin, (_req, res) => res.json(all('redirects')));

router.post('/', requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!b.from || !b.to) return res.status(400).json({ error: 'Попълнете „от" и „към".' });
  res.status(201).json(insert('redirects', {
    id: id(), from: norm(b.from), to: b.to, type: Number(b.type) || 301, hits: 0
  }));
});

router.put('/:id', requireAdmin, (req, res) => {
  const b = { ...req.body };
  if (b.from) b.from = norm(b.from);
  const r = update('redirects', req.params.id, b);
  if (!r) return res.status(404).json({ error: 'Няма такова пренасочване.' });
  res.json(r);
});

router.delete('/:id', requireAdmin, (req, res) => {
  if (!remove('redirects', req.params.id)) return res.status(404).json({ error: 'Няма такова пренасочване.' });
  res.json({ ok: true });
});

const norm = (p) => '/' + String(p).trim().replace(/^\/+/, '').replace(/\/+$/, '');
export default router;
