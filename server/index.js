import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';

import products from './routes/products.js';
import categories from './routes/categories.js';
import pages from './routes/pages.js';
import orders from './routes/orders.js';
import auth from './routes/auth.js';
import users from './routes/users.js';
import config from './routes/config.js';
import redirects from './routes/redirects.js';
import snippets from './routes/snippets.js';
import media, { UPLOAD_DIR } from './routes/media.js';
import { initDb, all, find, insert, update, getObject, id } from './db.js';
import { buildSitemap, buildRobots, injectMeta } from './seo.js';
import { securityHeaders, generalLimiter, authLimiter, verifyCaptcha } from './security.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

const app = express();
app.use(securityHeaders);
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(UPLOAD_DIR));

// --- API ---
app.use('/api', generalLimiter);
app.use('/api/auth/login', authLimiter, verifyCaptcha('login'));
app.use('/api/auth/register', authLimiter, verifyCaptcha('register'));
app.use('/api/products', products);
app.use('/api/categories', categories);
app.use('/api/pages', pages);
app.use('/api/orders', orders);
app.use('/api/auth', auth);
app.use('/api/users', users);
app.use('/api/redirects', redirects);
app.use('/api/snippets', snippets);
app.use('/api/media', media);
app.use('/api', config);
app.get('/api/health', (_req, res) => res.json({ ok: true }));

// --- SEO endpoints ---
app.get('/sitemap.xml', (_req, res) => res.type('application/xml').send(buildSitemap()));
app.get('/robots.txt', (_req, res) => res.type('text/plain').send(buildRobots()));

// --- Serve built React app + SEO meta injection (production) ---
const clientDist = join(__dirname, '..', 'client', 'dist');
const redirectMiddleware = (req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  const r = find('redirects', (x) => x.from === req.path);
  if (r) { update('redirects', r.id, { hits: (r.hits || 0) + 1 }); return res.redirect(r.type || 301, r.to); }
  next();
};
if (existsSync(clientDist)) {
  const indexHtml = readFileSync(join(clientDist, 'index.html'), 'utf-8');
  app.use(express.static(clientDist, { index: false }));
  app.use(redirectMiddleware);
  app.get('*', (req, res) => res.send(injectMeta(indexHtml, req.path)));
} else {
  app.use(redirectMiddleware);
}

// Ensure an admin account exists (created from seed adminEmail + adminPassword on first run)
function ensureAdmin() {
  if (all('users').some((u) => u.role === 'admin')) return;
  const settings = getObject('settings');
  const emailVal = (settings.adminEmail || 'admin@aqvabagno.bg').toLowerCase();
  insert('users', {
    id: id(), email: emailVal, name: 'Администратор', role: 'admin',
    passwordHash: bcrypt.hashSync(settings.adminPassword || 'admin', 10), createdAt: new Date().toISOString()
  });
  console.log(`  Admin account   →  ${emailVal}`);
}

// --- Start (after the database is ready) ---
(async () => {
  await initDb();
  ensureAdmin();
  app.listen(PORT, () => {
    console.log(`\n  AQVA Bagno API  →  http://localhost:${PORT}/api`);
    if (existsSync(clientDist)) console.log(`  Site (built)    →  http://localhost:${PORT}  (SEO meta injected)\n`);
    else console.log(`  Dev frontend    →  run "npm run dev" at the project root\n`);
  });
})();
