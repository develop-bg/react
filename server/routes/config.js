import { Router } from 'express';
import { getObject, setObject } from '../db.js';
import { requireAdmin } from './auth.js';
import { resolveMeta } from '../seo.js';

const router = Router();

// Resolved <head> meta for any route (single source of truth, used by the client on SPA navigation)
router.get('/meta', (req, res) => res.json(resolveMeta(req.query.path || '/')));

// Public site settings (password stripped)
router.get('/settings', (_req, res) => {
  const { adminPassword, ...safe } = getObject('settings');
  res.json(safe);
});
router.put('/settings', requireAdmin, (req, res) => {
  res.json(sanitizeSettings(setObject('settings', req.body)));
});
function sanitizeSettings(s) { const { adminPassword, ...safe } = s; return safe; }

// Global SEO settings (public read so the frontend can build heads on client nav)
router.get('/seo', (_req, res) => res.json(getObject('seo')));
router.put('/seo', requireAdmin, (req, res) => res.json(setObject('seo', req.body)));

// Store settings — public read strips secret payment keys
router.get('/store', (_req, res) => res.json(publicStore(getObject('store'))));
router.put('/store', requireAdmin, (req, res) => res.json(setObject('store', req.body)));
router.get('/store/full', requireAdmin, (_req, res) => res.json(getObject('store')));

// Security / captcha — public read exposes ONLY safe fields (site key); secret + internal stay hidden
router.get('/security', (_req, res) => {
  const s = getObject('security');
  res.json({
    captchaProvider: s.captchaProvider || 'turnstile',
    captchaSiteKey: s.captchaSiteKey || '',
    captchaActions: s.captchaActions || ['login', 'register', 'order'],
    captchaEnabled: !!s.captchaSecretKey
  });
});
router.get('/security/full', requireAdmin, (_req, res) => {
  const { authSecret, ...safe } = getObject('security'); // never expose the token-signing secret
  res.json(safe);
});
router.put('/security', requireAdmin, (req, res) => {
  const patch = { ...req.body };
  delete patch.authSecret; // protect the signing secret from being overwritten via API
  res.json(setObject('security', patch));
});

// Email settings (admin only)
router.get('/email', requireAdmin, (_req, res) => res.json(getObject('email')));
router.put('/email', requireAdmin, (req, res) => res.json(setObject('email', req.body)));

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
