import { Router } from 'express';
import { all, find, insert, update, remove, id } from '../db.js';
import { requireAdmin } from './auth.js';

const router = Router();

const slugify = (s) => String(s).toLowerCase().trim()
  .replace(/[^a-z0-9\u0400-\u04FF]+/g, '-').replace(/^-+|-+$/g, '');

// Fill SEO + variation defaults so the client always gets a complete shape.
function normalize(p) {
  return {
    ...p,
    attributes: Array.isArray(p.attributes) ? p.attributes : [],
    variations: Array.isArray(p.variations) ? p.variations : [],
    attrsList: Array.isArray(p.attrsList) ? p.attrsList : [],
    seo: {
      title: '', description: '', focusKeyword: '', canonical: '',
      robotsNoindex: false, robotsNofollow: false, advancedRobots: [],
      ogTitle: '', ogDescription: '', ogImage: '', schemaType: 'Product',
      ...(p.seo || {})
    }
  };
}

router.get('/', (req, res) => {
  let items = all('products').map(normalize);
  const { category, featured, q } = req.query;
  if (category) items = items.filter((p) => p.categorySlug === category);
  if (featured === 'true') items = items.filter((p) => p.featured);
  if (q) {
    const n = String(q).toLowerCase();
    items = items.filter((p) => p.name.toLowerCase().includes(n) || (p.shortDescription || '').toLowerCase().includes(n));
  }
  res.json(items);
});

router.get('/:slug', (req, res) => {
  const item = find('products', (p) => p.slug === req.params.slug || p.id === req.params.slug);
  if (!item) return res.status(404).json({ error: 'Продуктът не е намерен.' });
  res.json(normalize(item));
});

function payload(b) {
  return {
    name: b.name,
    categorySlug: b.categorySlug || '',
    sku: b.sku || '',
    price: Number(b.price) || 0,
    oldPrice: b.oldPrice === '' || b.oldPrice == null ? null : Number(b.oldPrice),
    inStock: b.inStock !== false,
    featured: !!b.featured,
    shortDescription: b.shortDescription || '',
    description: b.description || '',
    images: Array.isArray(b.images) ? b.images : (b.images ? [b.images] : []),
    attributes: Array.isArray(b.attributes) ? b.attributes : [],
    variations: Array.isArray(b.variations) ? b.variations.map((v) => ({
      id: v.id || id(),
      options: v.options || {},
      price: Number(v.price) || 0,
      oldPrice: v.oldPrice === '' || v.oldPrice == null ? null : Number(v.oldPrice),
      sku: v.sku || '',
      image: v.image || '',
      inStock: v.inStock !== false
    })) : [],
    attrsList: Array.isArray(b.attrsList) ? b.attrsList : [],
    seo: b.seo || {}
  };
}

router.post('/', requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!b.name) return res.status(400).json({ error: 'Името е задължително.' });
  const product = { id: id(), slug: b.slug ? slugify(b.slug) : slugify(b.name), ...payload(b) };
  res.status(201).json(normalize(insert('products', product)));
});

router.put('/:id', requireAdmin, (req, res) => {
  const existing = find('products', (p) => p.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Продуктът не е намерен.' });
  const b = req.body || {};
  const patch = payload(b);
  const newSlug = b.slug ? slugify(b.slug) : existing.slug;
  // Auto 301 when the slug changes (RankMath "auto-redirect on permalink change")
  if (newSlug && newSlug !== existing.slug) {
    insert('redirects', { id: id(), from: `/produkt/${existing.slug}`, to: `/produkt/${newSlug}`, type: 301, hits: 0, auto: true });
  }
  patch.slug = newSlug;
  res.json(normalize(update('products', req.params.id, patch)));
});

router.delete('/:id', requireAdmin, (req, res) => {
  if (!remove('products', req.params.id)) return res.status(404).json({ error: 'Продуктът не е намерен.' });
  res.json({ ok: true });
});

export default router;
