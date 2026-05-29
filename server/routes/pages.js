import { Router } from 'express';
import { all, find, insert, update, remove, id } from '../db.js';
import { requireAdmin } from './auth.js';

const router = Router();

const slugify = (s) => String(s).toLowerCase().trim()
  .replace(/[^a-z0-9\u0400-\u04FF]+/g, '-').replace(/^-+|-+$/g, '');

function normalize(p) {
  return {
    ...p,
    seo: {
      title: '', description: '', focusKeyword: '', canonical: '',
      robotsNoindex: false, robotsNofollow: false, advancedRobots: [],
      ogTitle: '', ogDescription: '', ogImage: '',
      schemaType: p.categorySlug === 'blog' ? 'Article' : 'WebPage',
      ...(p.seo || {})
    },
    blocks: Array.isArray(p.blocks) ? p.blocks : []
  };
}

router.get('/', (req, res) => {
  let items = all('pages').map(normalize);
  if (req.query.published === 'true') items = items.filter((p) => p.published);
  if (req.query.category) items = items.filter((p) => p.categorySlug === req.query.category);
  res.json(items);
});

router.get('/:slug', (req, res) => {
  const item = find('pages', (p) => p.slug === req.params.slug || p.id === req.params.slug);
  if (!item) return res.status(404).json({ error: 'Страницата не е намерена.' });
  res.json(normalize(item));
});

function payload(b) {
  return {
    title: b.title,
    template: b.template || 'standard',
    published: b.published !== false,
    excerpt: b.excerpt || '',
    heroImage: b.heroImage || null,
    categorySlug: b.categorySlug || null,
    content: b.content || '',
    blocks: Array.isArray(b.blocks) ? b.blocks : [],
    seo: b.seo || {}
  };
}

router.post('/', requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!b.title) return res.status(400).json({ error: 'Заглавието е задължително.' });
  const page = { id: id(), slug: b.slug ? slugify(b.slug) : slugify(b.title), ...payload(b) };
  res.status(201).json(normalize(insert('pages', page)));
});

router.put('/:id', requireAdmin, (req, res) => {
  const existing = find('pages', (p) => p.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Страницата не е намерена.' });
  const b = req.body || {};
  const patch = payload(b);
  const newSlug = b.slug ? slugify(b.slug) : existing.slug;
  if (newSlug && newSlug !== existing.slug) {
    insert('redirects', { id: id(), from: `/stranica/${existing.slug}`, to: `/stranica/${newSlug}`, type: 301, hits: 0, auto: true });
  }
  patch.slug = newSlug;
  res.json(normalize(update('pages', req.params.id, patch)));
});

router.delete('/:id', requireAdmin, (req, res) => {
  if (!remove('pages', req.params.id)) return res.status(404).json({ error: 'Страницата не е намерена.' });
  res.json({ ok: true });
});

export default router;
