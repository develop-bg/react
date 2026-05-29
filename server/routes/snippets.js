import { Router } from 'express';
import { all, find, insert, update, remove, id } from '../db.js';
import { requireAdmin } from './auth.js';

const router = Router();
const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Public: only enabled snippets, so the storefront can render shortcodes + load targeted CSS/JS
router.get('/', (_req, res) => res.json(all('snippets').filter((s) => s.enabled !== false)));
// Admin: full list
router.get('/all', requireAdmin, (_req, res) => res.json(all('snippets')));

function payload(b) {
  return {
    name: b.name || '',
    slug: b.slug ? slugify(b.slug) : slugify(b.name || ('snippet-' + Date.now())),
    kind: ['html', 'css', 'js'].includes(b.kind) ? b.kind : 'html',
    code: b.code || '',
    enabled: b.enabled !== false,
    // targeting: where this snippet is allowed to load (so we never load it where it's not needed)
    scope: ['all', 'home', 'shop', 'products', 'pages', 'categories', 'specific'].includes(b.scope) ? b.scope : 'all',
    targets: Array.isArray(b.targets) ? b.targets : [],          // slugs (for specific/products/pages/categories)
    autoLoad: !!b.autoLoad                                        // load automatically on matching pages (for css/js/global html)
  };
}

router.post('/', requireAdmin, (req, res) => {
  if (!req.body.name) return res.status(400).json({ error: 'Името е задължително.' });
  res.status(201).json(insert('snippets', { id: id(), ...payload(req.body) }));
});
router.put('/:id', requireAdmin, (req, res) => {
  const u = update('snippets', req.params.id, payload(req.body));
  if (!u) return res.status(404).json({ error: 'Не е намерено.' });
  res.json(u);
});
router.delete('/:id', requireAdmin, (req, res) => {
  if (!remove('snippets', req.params.id)) return res.status(404).json({ error: 'Не е намерено.' });
  res.json({ ok: true });
});

export default router;
