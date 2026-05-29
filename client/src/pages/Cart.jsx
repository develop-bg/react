import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { money } from '../api.js';
import Img from '../components/Img.jsx';

export default function Cart() {
  const { items, setQty, remove, subtotal } = useCart();
  const { shippingFor, store } = useSite();
  const shipping = shippingFor(subtotal);
  const freeOver = store && store.freeShippingOver;

  if (items.length === 0) {
    return (
      <div className="container empty">
        <h2>Количката е празна</h2>
        <p style={{ color: 'var(--ink-soft)', marginBottom: 24 }}>Разгледайте каталога и добавете нещо красиво за банята си.</p>
        <Link to="/magazin" className="btn btn-brass">Към магазина</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <p className="crumb"><Link to="/">Начало</Link> / Количка</p>
      <div className="page-head"><h1>Количка</h1></div>

      <div className="cart-grid">
        <div>
          {items.map((i) => (
            <div className="cart-row" key={i.key}>
              <Img src={i.image} alt={i.name} className="thumb-sm" />
              <div>
                <h4><Link to={`/produkt/${i.slug}`}>{i.name}</Link></h4>
                {i.variationLabel && <div style={{ color: 'var(--brass-deep)', fontSize: 13 }}>{i.variationLabel}</div>}
                <div style={{ color: 'var(--muted)', fontSize: 14 }}>{money(i.price)} / бр.</div>
                <button className="rm" onClick={() => remove(i.key)}>Премахни</button>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="qty" style={{ marginBottom: 8 }}>
                  <button onClick={() => setQty(i.key, i.qty - 1)}>−</button>
                  <span>{i.qty}</span>
                  <button onClick={() => setQty(i.key, i.qty + 1)}>+</button>
                </div>
                <div className="price">{money(i.price * i.qty)}</div>
              </div>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h3>Обобщение</h3>
          <div className="summary-row"><span>Междинна сума</span><span>{money(subtotal)}</span></div>
          <div className="summary-row"><span>Доставка</span><span>{shipping === 0 ? 'Безплатна' : money(shipping)}</span></div>
          {freeOver != null && subtotal < freeOver && (
            <p className="form-note">Безплатна доставка при поръчка над {money(freeOver)}.</p>
          )}
          <div className="summary-total"><span>Общо</span><span>{money(subtotal + shipping)}</span></div>
          <Link to="/porachka" className="btn btn-brass" style={{ width: '100%', justifyContent: 'center', marginTop: 20 }}>Към поръчка</Link>
          <Link to="/magazin" className="link-brass" style={{ display: 'block', textAlign: 'center', marginTop: 16 }}>← Продължи пазаруването</Link>
        </aside>
      </div>
    </div>
  );
}
