// SEO engine: resolves meta for any entity, builds JSON-LD schema,
// renders <head> tags for server-side injection, and builds sitemap.xml.
import { all, find } from './db.js';

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const strip = (html = '') => String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const clip = (s = '', n) => (s.length > n ? s.slice(0, n - 1).trim() + '…' : s);

export function seoSettings() { return all('seo') || {}; }
export function storeSettings() { return all('store') || {}; }
function siteName() { return (all('settings') || {}).siteName || 'AQVA Bagno'; }

export function absUrl(path = '/') {
  const base = (seoSettings().siteUrl || '').replace(/\/$/, '');
  if (/^https?:\/\//.test(path)) return path;
  return base + (path.startsWith('/') ? path : '/' + path);
}

function applyTemplate(title) {
  const s = seoSettings();
  const tpl = s.titleTemplate || '%title% %sep% %sitename%';
  return tpl.replace('%title%', title).replace('%sep%', s.titleSeparator || '–').replace('%sitename%', siteName()).trim();
}

// Resolve the meta for a given route. Returns a flat object.
export function resolveMeta(path) {
  const s = seoSettings();
  const defaultImg = absUrl(s.defaultSocialImage || '/images/social-default.jpg');
  let meta = {
    title: applyTemplate(s.homeTitle || siteName()),
    description: s.homeDescription || '',
    canonical: absUrl(path),
    robots: 'index, follow',
    ogType: 'website',
    image: defaultImg,
    schema: []
  };

  // Home
  if (path === '/' || path === '') {
    meta.title = s.homeTitle || applyTemplate(siteName());
    meta.schema = [orgSchema(), websiteSchema()];
    return meta;
  }

  // Product
  let m = path.match(/^\/produkt\/([^/?#]+)/);
  if (m) {
    const p = find('products', (x) => x.slug === decodeURIComponent(m[1]));
    if (p) return productMeta(p, path);
  }
  // Page (incl. blog posts)
  m = path.match(/^\/stranica\/([^/?#]+)/);
  if (m) {
    const pg = find('pages', (x) => x.slug === decodeURIComponent(m[1]));
    if (pg) return pageMeta(pg, path);
  }
  // Category / blog archive
  m = path.match(/^\/kategoriya\/([^/?#]+)/);
  if (m) {
    const c = find('categories', (x) => x.slug === decodeURIComponent(m[1]));
    if (c) {
      meta.title = applyTemplate(c.name);
      meta.description = c.description || '';
      meta.canonical = absUrl(path);
      meta.schema = [breadcrumbSchema([['Начало', '/'], [c.name, path]])];
      return meta;
    }
  }
  if (path.startsWith('/magazin')) {
    meta.title = applyTemplate('Магазин');
    meta.description = 'Целият каталог на ' + siteName() + '.';
  }
  return meta;
}

export function productSeo(p) { return p.seo || {}; }

function priceRange(p) {
  const list = (p.variations && p.variations.length)
    ? p.variations.map((v) => Number(v.price) || 0)
    : [Number(p.price) || 0];
  return { low: Math.min(...list), high: Math.max(...list) };
}

function productMeta(p, path) {
  const s = seoSettings(); const seo = p.seo || {};
  const desc = seo.description || p.shortDescription || clip(strip(p.description), 160);
  const img = absUrl(seo.ogImage || (p.images && p.images[0]) || s.defaultSocialImage || '');
  return {
    title: seo.title ? applyTemplate(seo.title) : applyTemplate(p.name),
    description: desc,
    canonical: absUrl(seo.canonical || path),
    robots: robotsStr(seo),
    ogType: 'product',
    ogTitle: seo.ogTitle || seo.title || p.name,
    ogDescription: seo.ogDescription || desc,
    image: img,
    schema: [productSchema(p, path), breadcrumbSchema([['Начало', '/'], ['Магазин', '/magazin'], [p.name, path]])]
  };
}

function pageMeta(pg, path) {
  const s = seoSettings(); const seo = pg.seo || {};
  const desc = seo.description || pg.excerpt || clip(strip(pg.content), 160);
  const img = absUrl(seo.ogImage || pg.heroImage || s.defaultSocialImage || '');
  const isBlog = pg.categorySlug === 'blog';
  return {
    title: seo.title ? applyTemplate(seo.title) : applyTemplate(pg.title),
    description: desc,
    canonical: absUrl(seo.canonical || path),
    robots: robotsStr(seo),
    ogType: isBlog ? 'article' : 'website',
    ogTitle: seo.ogTitle || seo.title || pg.title,
    ogDescription: seo.ogDescription || desc,
    image: img,
    schema: [
      isBlog ? articleSchema(pg, path) : webPageSchema(pg, path),
      breadcrumbSchema(isBlog ? [['Начало', '/'], ['Блог', '/kategoriya/blog'], [pg.title, path]] : [['Начало', '/'], [pg.title, path]])
    ]
  };
}

function robotsStr(seo = {}) {
  const parts = [seo.robotsNoindex ? 'noindex' : 'index', seo.robotsNofollow ? 'nofollow' : 'follow'];
  if (Array.isArray(seo.advancedRobots)) parts.push(...seo.advancedRobots);
  return parts.join(', ');
}

// ---------- JSON-LD builders ----------
function orgSchema() {
  const s = seoSettings();
  return {
    '@context': 'https://schema.org', '@type': s.kgType || 'Organization',
    name: s.orgName || siteName(), url: absUrl('/'),
    logo: absUrl(s.orgLogo || '/images/logo.png'),
    sameAs: (s.socialProfiles || []).filter(Boolean)
  };
}
function websiteSchema() {
  return {
    '@context': 'https://schema.org', '@type': 'WebSite',
    name: siteName(), url: absUrl('/'),
    potentialAction: { '@type': 'SearchAction', target: absUrl('/magazin?q={search_term_string}'), 'query-input': 'required name=search_term_string' }
  };
}
function productSchema(p, path) {
  const { low, high } = priceRange(p);
  const offers = (p.variations && p.variations.length)
    ? { '@type': 'AggregateOffer', lowPrice: low, highPrice: high, priceCurrency: storeSettings().currency || 'BGN', offerCount: p.variations.length, availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' }
    : { '@type': 'Offer', price: p.price, priceCurrency: storeSettings().currency || 'BGN', availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: absUrl(path) };
  return {
    '@context': 'https://schema.org', '@type': p.seo?.schemaType || 'Product',
    name: p.name, description: strip(p.description) || p.shortDescription,
    sku: p.sku || undefined, image: p.images?.map((i) => absUrl(i)) || [],
    brand: { '@type': 'Brand', name: seoSettings().orgName || siteName() },
    offers
  };
}
function articleSchema(pg, path) {
  return {
    '@context': 'https://schema.org', '@type': pg.seo?.schemaType || 'Article',
    headline: pg.title, description: pg.excerpt || clip(strip(pg.content), 160),
    image: pg.heroImage ? [absUrl(pg.heroImage)] : undefined,
    author: { '@type': 'Organization', name: seoSettings().orgName || siteName() },
    publisher: orgSchema(), mainEntityOfPage: absUrl(path)
  };
}
function webPageSchema(pg, path) {
  return { '@context': 'https://schema.org', '@type': pg.seo?.schemaType || 'WebPage', name: pg.title, url: absUrl(path), description: pg.excerpt || '' };
}
function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absUrl(url) }))
  };
}

// ---------- Render <head> and inject into index.html ----------
export function renderHead(meta) {
  const og = meta.ogTitle || meta.title;
  const ogd = meta.ogDescription || meta.description;
  const s = seoSettings();
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${esc(meta.robots)}" />`,
    `<link rel="canonical" href="${esc(meta.canonical)}" />`,
    `<meta property="og:type" content="${esc(meta.ogType || 'website')}" />`,
    `<meta property="og:title" content="${esc(og)}" />`,
    `<meta property="og:description" content="${esc(ogd)}" />`,
    `<meta property="og:url" content="${esc(meta.canonical)}" />`,
    `<meta property="og:site_name" content="${esc(siteName())}" />`,
    meta.image ? `<meta property="og:image" content="${esc(meta.image)}" />` : '',
    `<meta name="twitter:card" content="${esc(s.twitterCard || 'summary_large_image')}" />`,
    s.twitterSite ? `<meta name="twitter:site" content="${esc(s.twitterSite)}" />` : '',
    `<meta name="twitter:title" content="${esc(og)}" />`,
    `<meta name="twitter:description" content="${esc(ogd)}" />`,
    meta.image ? `<meta name="twitter:image" content="${esc(meta.image)}" />` : ''
  ];
  const schema = (meta.schema || []).filter(Boolean)
    .map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`);
  return tags.filter(Boolean).concat(schema).join('\n    ');
}

export function injectMeta(html, path) {
  const meta = resolveMeta(path);
  const head = renderHead(meta);
  // Remove the static <title> and any default description, then inject before </head>
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/i, '');
  return out.replace('</head>', `    ${head}\n  </head>`);
}

// ---------- sitemap.xml ----------
export function buildSitemap() {
  const urls = [];
  const add = (loc, priority = '0.7') => urls.push({ loc: absUrl(loc), priority });
  add('/', '1.0'); add('/magazin', '0.9');
  all('categories').forEach((c) => add(`/kategoriya/${c.slug}`, '0.8'));
  all('products').forEach((p) => { if (!(p.seo && p.seo.robotsNoindex)) add(`/produkt/${p.slug}`, '0.8'); });
  all('pages').forEach((p) => { if (p.published && !(p.seo && p.seo.robotsNoindex)) add(`/stranica/${p.slug}`, '0.6'); });
  const body = urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><priority>${u.priority}</priority></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
}

export function buildRobots() {
  const s = seoSettings();
  const base = (s.siteUrl || '').replace(/\/$/, '');
  return (s.robotsTxt || 'User-agent: *\nAllow: /').replace(/\{SITEURL\}/g, base);
}
