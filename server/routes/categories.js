import { Router } from 'express';
import { all, find, insert, update, remove, id } from '../db.js';
import { requireAdmin } from './auth.js';

const router = Router();

const slugify = (s) => String(s).toLowerCase().trim()
  .replace(/[^a-z0-9\u0400-\u04FF]+/g, '-').replace(/^-+|-+$/g, '');

function normalize(c) {
  return { ...c, customHtml: c.customHtml || '', seo: { title: '', description: '', focusKeyword: '', schemaType: 'CollectionPage', ...(c.seo || {}) } };
}

router.get('/', (req, res) => {
  let items = all('categories').map(normalize);
  if (req.query.type) items = items.filter((c) => c.type === req.query.type);
  res.json(items);
});

router.get('/:slug', (req, res) => {
  const item = find('categories', (c) => c.slug === req.params.slug || c.id === req.params.slug);
  if (!item) return res.status(404).json({ error: 'Категорията не е намерена.' });
  res.json(normalize(item));
});

router.post('/', requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!b.name) return res.status(400).json({ error: 'Името е задължително.' });
  const cat = {
    id: id(),
    slug: b.slug ? slugify(b.slug) : slugify(b.name),
    name: b.name,
    type: b.type === 'blog' ? 'blog' : 'product',
    description: b.description || '',
    customHtml: b.customHtml || '',
    seo: b.seo || {}
  };
  res.status(201).json(normalize(insert('categories', cat)));
});

router.put('/:id', requireAdmin, (req, res) => {
  const b = { ...req.body };
  if (b.slug) b.slug = slugify(b.slug);
  const updated = update('categories', req.params.id, b);
  if (!updated) return res.status(404).json({ error: 'Категорията не е намерена.' });
  res.json(normalize(updated));
});

router.delete('/:id', requireAdmin, (req, res) => {
  const ok = remove('categories', req.params.id);
  if (!ok) return res.status(404).json({ error: 'Категорията не е намерена.' });
  res.json({ ok: true });
});

export default router;
