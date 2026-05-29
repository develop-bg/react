import express from 'express';
import cors from 'cors';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';

import products from './routes/products.js';
import categories from './routes/categories.js';
import pages from './routes/pages.js';
import orders from './routes/orders.js';
import auth from './routes/auth.js';
import config from './routes/config.js';
import redirects from './routes/redirects.js';
import { all, find, update } from './db.js';
import { buildSitemap, buildRobots, injectMeta } from './seo.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

const app = express();
app.use(cors());
app.use(express.json({ limit: '3mb' }));

// --- API ---
app.use('/api/products', products);
app.use('/api/categories', categories);
app.use('/api/pages', pages);
app.use('/api/orders', orders);
app.use('/api/auth', auth);
app.use('/api/redirects', redirects);
app.use('/api', config); // /api/settings, /api/seo, /api/store
app.get('/api/health', (_req, res) => res.json({ ok: true }));

// --- SEO endpoints ---
app.get('/sitemap.xml', (_req, res) => {
  res.type('application/xml').send(buildSitemap());
});
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(buildRobots());
});

// --- Serve built React app + SEO meta injection (production) ---
const clientDist = join(__dirname, '..', 'client', 'dist');
if (existsSync(clientDist)) {
  const indexHtml = readFileSync(join(clientDist, 'index.html'), 'utf-8');

  // Static assets (js/css/images/favicon) — does not match unknown SPA routes
  app.use(express.static(clientDist, { index: false }));

  // 301/302 redirects (manual + auto-created on slug change)
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    const r = find('redirects', (x) => x.from === req.path);
    if (r) {
      update('redirects', r.id, { hits: (r.hits || 0) + 1 });
      return res.redirect(r.type || 301, r.to);
    }
    next();
  });

  // SPA fallback with per-route <head> injected for crawlers & social scrapers
  app.get('*', (req, res) => {
    res.send(injectMeta(indexHtml, req.path));
  });
} else {
  // Dev mode: Vite serves the frontend; redirects still apply for direct hits
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    const r = find('redirects', (x) => x.from === req.path);
    if (r) { update('redirects', r.id, { hits: (r.hits || 0) + 1 }); return res.redirect(r.type || 301, r.to); }
    next();
  });
}

app.listen(PORT, () => {
  console.log(`\n  AQVA Bagno API  →  http://localhost:${PORT}/api`);
  console.log(`  Sitemap         →  http://localhost:${PORT}/sitemap.xml`);
  if (existsSync(clientDist)) console.log(`  Site (built)    →  http://localhost:${PORT}  (SEO meta injected)\n`);
  else console.log(`  Dev frontend    →  run "npm run dev" at the project root\n`);
});
