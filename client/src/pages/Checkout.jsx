import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { api, money } from '../api.js';

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { shippingFor, store } = useSite();
  const navigate = useNavigate();
  const shipping = shippingFor(subtotal);

  const methods = useMemo(() => (store?.payments || []).filter((p) => p.enabled), [store]);
  const [form, setForm] = useState({ name: '', phone: '', email: '', city: '', address: '' });
  const [payment, setPayment] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Default to first enabled method
  const activePayment = payment || (methods[0] && methods[0].id) || '';
  const activeMethod = methods.find((m) => m.id === activePayment);

  if (items.length === 0) {
    return (
      <div className="container empty">
        <h2>Количката е празна</h2>
        <Link to="/magazin" className="btn btn-ghost">Към магазина</Link>
      </div>
    );
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setError('');
    if (!form.name || !form.phone) { setError('Моля, попълнете име и телефон.'); return; }
    setBusy(true);
    try {
      const order = await api.createOrder({
        items: items.map((i) => ({ id: i.id, slug: i.slug, name: i.name + (i.variationLabel ? ` (${i.variationLabel})` : ''), price: i.price, qty: i.qty })),
        customer: { ...form, payment: activeMethod ? activeMethod.title : activePayment },
        note, shipping
      });
      clear();
      navigate(`/uspeshna-porachka/${order.number}`);
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <div className="container">
      <p className="crumb"><Link to="/">Начало</Link> / <Link to="/kolichka">Количка</Link> / Поръчка</p>
      <div className="page-head"><h1>Финализиране на поръчка</h1></div>

      <div className="cart-grid">
        <div>
          {error && <div className="alert alert-error">{error}</div>}

          <h3 style={{ fontSize: 22, marginBottom: 16 }}>Данни за доставка</h3>
          <div className="field-row">
            <div className="field"><label>Име и фамилия *</label><input value={form.name} onChange={set('name')} /></div>
            <div className="field"><label>Телефон *</label><input value={form.phone} onChange={set('phone')} /></div>
          </div>
          <div className="field"><label>Имейл</label><input type="email" value={form.email} onChange={set('email')} /></div>
          <div className="field-row">
            <div className="field"><label>Град</label><input value={form.city} onChange={set('city')} /></div>
            <div className="field"><label>Адрес</label><input value={form.address} onChange={set('address')} /></div>
          </div>

          <h3 style={{ fontSize: 22, margin: '26px 0 14px' }}>Начин на плащане</h3>
          {methods.length === 0 && <p className="form-note">Няма активни методи за плащане. Активирайте от админ панела (Магазин → Плащания).</p>}
          {methods.map((m) => (
            <label key={m.id} className={`pay-option ${activePayment === m.id ? 'active' : ''}`}>
              <input type="radio" name="pay" checked={activePayment === m.id} onChange={() => setPayment(m.id)} />
              <span>
                <strong>{m.title}</strong>
                {m.description && <em>{m.description}</em>}
                {activePayment === m.id && m.extra && <span className="pay-extra">{m.extra}</span>}
              </span>
            </label>
          ))}

          <div className="field" style={{ marginTop: 20 }}>
            <label>Бележка към поръчката</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Незадължително" />
          </div>
        </div>

        <aside className="summary">
          <h3>Вашата поръчка</h3>
          {items.map((i) => (
            <div className="summary-row" key={i.key}>
              <span>{i.name}{i.variationLabel ? ` (${i.variationLabel})` : ''} × {i.qty}</span>
              <span>{money(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="summary-row"><span>Доставка</span><span>{shipping === 0 ? 'Безплатна' : money(shipping)}</span></div>
          <div className="summary-total"><span>Общо</span><span>{money(subtotal + shipping)}</span></div>
          <button className="btn btn-brass" onClick={submit} disabled={busy} style={{ width: '100%', justifyContent: 'center', marginTop: 20 }}>
            {busy ? 'Обработва се…' : 'Потвърди поръчката'}
          </button>
          <p className="form-note" style={{ marginTop: 14, textAlign: 'center' }}>
            С потвърждаване приемате <Link to="/stranica/obshti-uslovia" className="link-brass">общите условия</Link>.
          </p>
        </aside>
      </div>
    </div>
  );
}
