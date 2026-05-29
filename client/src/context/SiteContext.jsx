import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setCurrency } from '../api.js';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [store, setStore] = useState(null);
  const [seo, setSeo] = useState(null);
  const [settings, setSettings] = useState(null);
  const [snippets, setSnippets] = useState([]);

  useEffect(() => {
    api.store().then((s) => { setCurrency(s); setStore(s); }).catch(() => {});
    api.seo().then(setSeo).catch(() => {});
    api.settings().then(setSettings).catch(() => {});
    api.snippets().then(setSnippets).catch(() => {});
  }, []);

  const shippingFor = (subtotal, zoneId) => {
    if (!store) return 0;
    const zones = store.shippingZones || [];
    if (zones.length) {
      const zone = zones.find((z) => z.id === zoneId) || zones[0];
      if (zone.freeOver != null && subtotal >= zone.freeOver) return 0;
      return Number(zone.rate) || 0;
    }
    if (store.freeShippingOver != null && subtotal >= store.freeShippingOver) return 0;
    return Number(store.flatRate) || 0;
  };

  // Replace [snippet:slug] shortcodes in any HTML string with the snippet's HTML code
  const renderSnippets = useCallback((html) => {
    if (!html || !snippets.length) return html || '';
    return html.replace(/\[snippet:([a-z0-9-]+)\]/gi, (m, slug) => {
      const s = snippets.find((x) => x.slug === slug && x.kind === 'html');
      return s ? s.code : '';
    });
  }, [snippets]);

  return (
    <SiteContext.Provider value={{ store, seo, settings, snippets, shippingFor, renderSnippets }}>
      {children}
    </SiteContext.Provider>
  );
}

export const useSite = () => useContext(SiteContext) || { store: null, seo: null, settings: null, snippets: [], shippingFor: () => 0, renderSnippets: (h) => h };
