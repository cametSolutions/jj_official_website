import { catalogues } from './data/library';
import { createContext, useContext, useEffect, useState } from 'react';
import { categories, products } from './data/catalogue';
import { clients } from './data/clients';
import { withCleanProductPhoto } from './data/productMedia';

const cleanSeedProducts = products.map(withCleanProductPhoto);

const Store = createContext(null);
export const useStore = () => useContext(Store);
export async function api(path, options = {}) {
  const response = await fetch((import.meta.env.VITE_API_URL || '/api') + path, {
    credentials: 'include',
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The service is temporarily unavailable.');
  return data;
}

export function StoreProvider({ children }) {
  const [data, setData] = useState({ products: cleanSeedProducts, categories, catalogues, logos: clients, banners: [], testimonials: [] });
  const [user, setUser] = useState(null);
  const [saved, setSaved] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem('jj-wishlist') || '[]');
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  });
  const refresh = () => api('/storefront').then(storefront => {
    setData({ catalogues, ...storefront, products: storefront.products.map(withCleanProductPhoto) });
  });
  const refreshAccount = () => api('/account').then(setUser);
  useEffect(() => {
    refresh().catch(() => {});
    refreshAccount().catch(() => {});
  }, []);
  useEffect(() => { localStorage.setItem('jj-wishlist', JSON.stringify(saved)); }, [saved]);
  function toggleSaved(id) {
    setSaved(items => items.includes(id) ? items.filter(item => item !== id) : [...items, id]);
  }
  return <Store.Provider value={{ ...data, refresh, user, refreshAccount, saved, toggleSaved }}>{children}</Store.Provider>;
}


