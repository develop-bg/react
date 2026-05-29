import { createContext, useContext, useEffect, useState } from 'react';
import { api, setCurrency } from '../api.js';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [store, setStore] = useState(null);
  const [seo, setSeo] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api.store().then((s) => { setCurrency(s); setStore(s); }).catch(() => {});
    api.seo().then(setSeo).catch(() => {});
    api.settings().then(setSettings).catch(() => {});
  }, []);

  // Shipping calculation from store settings
  const shippingFor = (subtotal) => {
    if (!store) return 0;
    if (store.freeShippingOver != null && subtotal >= store.freeShippingOver) return 0;
    return Number(store.flatRate) || 0;
  };

  return (
    <SiteContext.Provider value={{ store, seo, settings, shippingFor }}>
      {children}
    </SiteContext.Provider>
  );
}

export const useSite = () => useContext(SiteContext) || { store: null, seo: null, settings: null, shippingFor: () => 0 };
