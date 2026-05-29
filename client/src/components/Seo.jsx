import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api.js';

// Keeps <head> correct during client-side navigation by asking the server's
// SEO engine to resolve meta for the current path (same source of truth the
// server uses to inject meta for crawlers on first load).
function upsertMeta(attr, key, content) {
  if (content == null) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
}
function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) { el = document.createElement('link'); el.setAttribute('rel', rel); document.head.appendChild(el); }
  el.setAttribute('href', href);
}

export default function Seo() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Don't manage the admin area's head.
    if (pathname.startsWith('/admin')) return;
    let cancelled = false;
    api.meta(pathname).then((m) => {
      if (cancelled || !m) return;
      if (m.title) document.title = m.title;
      upsertMeta('name', 'description', m.description);
      upsertMeta('name', 'robots', m.robots);
      upsertLink('canonical', m.canonical);
      upsertMeta('property', 'og:type', m.ogType || 'website');
      upsertMeta('property', 'og:title', m.ogTitle || m.title);
      upsertMeta('property', 'og:description', m.ogDescription || m.description);
      upsertMeta('property', 'og:url', m.canonical);
      if (m.image) upsertMeta('property', 'og:image', m.image);
      upsertMeta('name', 'twitter:title', m.ogTitle || m.title);
      upsertMeta('name', 'twitter:description', m.ogDescription || m.description);
      if (m.image) upsertMeta('name', 'twitter:image', m.image);

      // Refresh JSON-LD blocks we manage
      document.head.querySelectorAll('script[data-seo-jsonld]').forEach((s) => s.remove());
      (m.schema || []).forEach((obj) => {
        const s = document.createElement('script');
        s.type = 'application/ld+json';
        s.setAttribute('data-seo-jsonld', '1');
        s.textContent = JSON.stringify(obj);
        document.head.appendChild(s);
      });
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [pathname]);

  return null;
}
