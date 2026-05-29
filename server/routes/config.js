import { Router } from 'express';
import { getObject, setObject } from '../db.js';
import { requireAuth } from './auth.js';
import { resolveMeta } from '../seo.js';

const router = Router();

// Resolved <head> meta for any route (single source of truth, used by the client on SPA navigation)
router.get('/meta', (req, res) => res.json(resolveMeta(req.query.path || '/')));

// Public site settings (password stripped)
router.get('/settings', (_req, res) => {
  const { adminPassword, ...safe } = getObject('settings');
  res.json(safe);
});
router.put('/settings', requireAuth, (req, res) => {
  res.json(sanitizeSettings(setObject('settings', req.body)));
});
function sanitizeSettings(s) { const { adminPassword, ...safe } = s; return safe; }

// Global SEO settings (public read so the frontend can build heads on client nav)
router.get('/seo', (_req, res) => res.json(getObject('seo')));
router.put('/seo', requireAuth, (req, res) => res.json(setObject('seo', req.body)));

// Store settings — public read strips secret payment keys
router.get('/store', (_req, res) => res.json(publicStore(getObject('store'))));
router.put('/store', requireAuth, (req, res) => res.json(setObject('store', req.body)));
router.get('/store/full', requireAuth, (_req, res) => res.json(getObject('store')));

function publicStore(store) {
  const s = { ...store };
  if (Array.isArray(s.payments)) {
    s.payments = s.payments.map((p) => {
      const { stripeSecretKey, ...rest } = p; // never expose secret keys publicly
      return rest;
    });
  }
  return s;
}

export default router;
