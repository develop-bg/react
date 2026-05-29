import { createContext, useContext, useState, useCallback, useMemo } from 'react';

const CartContext = createContext(null);

const lineKey = (productId, variationId) => productId + '::' + (variationId || '');
const optionLabel = (opts) => opts ? Object.entries(opts).map(([k, v]) => `${k}: ${v}`).join(', ') : '';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]); // { key, id, slug, name, variationId, variationLabel, price, image, qty }

  const add = useCallback((product, qty = 1, variation = null) => {
    const key = lineKey(product.id, variation && variation.id);
    const price = variation ? variation.price : product.price;
    const image = (variation && variation.image) || (product.images && product.images[0]) || '';
    setItems((cur) => {
      const found = cur.find((i) => i.key === key);
      if (found) return cur.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      return [...cur, {
        key, id: product.id, slug: product.slug, name: product.name,
        variationId: variation && variation.id,
        variationLabel: variation ? optionLabel(variation.options) : '',
        price, image, qty
      }];
    });
  }, []);

  const setQty = useCallback((key, qty) => {
    setItems((cur) => cur.map((i) => (i.key === key ? { ...i, qty: Math.max(1, qty) } : i)));
  }, []);
  const remove = useCallback((key) => setItems((cur) => cur.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const count = useMemo(() => items.reduce((n, i) => n + i.qty, 0), [items]);
  const subtotal = useMemo(() => items.reduce((n, i) => n + i.price * i.qty, 0), [items]);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, count, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
