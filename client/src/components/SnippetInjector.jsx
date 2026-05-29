import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext.jsx';

// Auto-loads CSS/JS (and global HTML) snippets ONLY on the pages they target,
// so the server/browser never loads resources where they aren't needed.
function matchScope(snippet, path) {
  const s = snippet.scope || 'all';
  if (s === 'all') return true;
  if (s === 'home') return path === '/';
  if (s === 'shop') return path.startsWith('/magazin');
  if (s === 'products') return path.startsWith('/produkt/');
  if (s === 'pages') return path.startsWith('/stranica/');
  if (s === 'categories') return path.startsWith('/kategoriya/');
  if (s === 'specific') {
    const last = decodeURIComponent(path.split('/').filter(Boolean).pop() || '');
    return (snippet.targets || []).includes(last);
  }
  return false;
}

export default function SnippetInjector() {
  const { pathname } = useLocation();
  const { snippets } = useSite();

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    const injected = [];
    snippets.filter((s) => s.autoLoad && matchScope(s, pathname)).forEach((s) => {
      let el;
      if (s.kind === 'css') { el = document.createElement('style'); el.textContent = s.code; }
      else if (s.kind === 'js') { el = document.createElement('script'); el.textContent = s.code; }
      else return; // html auto-load handled via shortcodes/blocks, not global injection
      el.setAttribute('data-snippet', s.slug);
      document.head.appendChild(el);
      injected.push(el);
    });
    return () => injected.forEach((el) => el.remove());
  }, [pathname, snippets]);

  return null;
}
