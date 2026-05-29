import { useState, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api, money } from '../api.js';
import Captcha from '../components/Captcha.jsx';

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { shippingFor, store } = useSite();
  const { user, applyAuth } = useAuth();
  const navigate = useNavigate();
  const zones = store?.shippingZones || [];
  const [zoneId, setZoneId] = useState('');
  const activeZone = zoneId || (zones[0] && zones[0].id) || '';
  const shipping = shippingFor(subtotal, activeZone);

  const methods = useMemo(() => (store?.payments || []).filter((p) => p.enabled), [store]);
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '', email: user?.email || '',
    city: user?.city || '', address: user?.address || ''
  });
  const [payment, setPayment] = useState('');
  const [note, setNote] = useState('');
  const [createAccount, setCreateAccount] = useState(false);
  const [accPassword, setAccPassword] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const onToken = useCallback((t) => setCaptcha(t), []);

  const activePayment = payment || (methods[0] && methods[0].id) || '';
  const activeMethod = methods.find((m) => m.id === activePayment);

  if (items.length === 0) {
    return (<div className="container empty"><h2>Количката е празна</h2><Link to="/magazin" className="btn btn-ghost">Към магазина</Link></div>);
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setError('');
    if (!form.name || !form.phone) { setError('Моля, попълнете име и телефон.'); return; }
    if (createAccount && accPassword.length < 6) { setError('Паролата за акаунта трябва да е поне 6 знака.'); return; }
    setBusy(true);
    try {
      const res = await api.createOrder({
        items: items.map((i) => ({ id: i.id, slug: i.slug, name: i.name + (i.variationLabel ? ` (${i.variationLabel})` : ''), price: i.price, qty: i.qty })),
        customer: { ...form, payment: activeMethod ? activeMethod.title : activePayment, zone: (zones.find((z) => z.id === activeZone) || {}).name || '' },
        note, shipping,
        createAccount: createAccount && !user, password: createAccount ? accPassword : undefined,
        captchaToken: captcha
      });
      if (res.account) applyAuth(res.account); // auto-login the freshly created account
      clear();
      navigate(`/uspeshna-porachka/${res.number}`);
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <div className="container">
      <p className="crumb"><Link to="/">Начало</Link> / <Link to="/kolichka">Количка</Link> / Поръчка</p>
      <div className="page-head"><h1>Финализиране на поръчка</h1></div>

      <div className="cart-grid">
        <div>
          {error && <div className="alert alert-error">{error}</div>}
          {!user && <p className="form-note" style={{ marginBottom: 16 }}>Имате акаунт? <Link to="/vhod" className="link-brass">Влезте</Link>, за да се попълни автоматично.</p>}

          <h3 style={{ fontSize: 22, marginBottom: 16 }}>Данни за доставка</h3>
          <div className="field-row">
            <div className="field"><label>Име и фамилия *</label><input value={form.name} onChange={set('name')} /></div>
            <div className="field"><label>Телефон *</label><input value={form.phone} onChange={set('phone')} /></div>
          </div>
          <div className="field"><label>Имейл</label><input type="email" value={form.email} onChange={set('email')} disabled={!!user} /></div>
          <div className="field-row">
            <div className="field"><label>Град</label><input value={form.city} onChange={set('city')} /></div>
            <div className="field"><label>Адрес</label><input value={form.address} onChange={set('address')} /></div>
          </div>

          {zones.length > 0 && (
            <div className="field"><label>Зона на доставка</label>
              <select value={activeZone} onChange={(e) => setZoneId(e.target.value)}>
                {zones.map((z) => <option key={z.id} value={z.id}>{z.name} — {z.rate} ({z.freeOver != null ? `безпл. над ${z.freeOver}` : 'без праг'})</option>)}
              </select>
            </div>
          )}

          {!user && form.email && (
            <div className="block-card" style={{ marginTop: 4 }}>
              <label className="chk"><input type="checkbox" checked={createAccount} onChange={(e) => setCreateAccount(e.target.checked)} /> Създай ми акаунт, за да следя поръчките си</label>
              {createAccount && (
                <div className="field" style={{ marginTop: 10 }}>
                  <label>Парола за акаунта</label>
                  <input type="password" value={accPassword} onChange={(e) => setAccPassword(e.target.value)} placeholder="поне 6 знака" />
                </div>
              )}
            </div>
          )}

          <h3 style={{ fontSize: 22, margin: '26px 0 14px' }}>Начин на плащане</h3>
          {methods.length === 0 && <p className="form-note">Няма активни методи за плащане. Активирайте от админ панела.</p>}
          {methods.map((m) => (
            <label key={m.id} className={`pay-option ${activePayment === m.id ? 'active' : ''}`}>
              <input type="radio" name="pay" checked={activePayment === m.id} onChange={() => setPayment(m.id)} />
              <span><strong>{m.title}</strong>{m.description && <em>{m.description}</em>}{activePayment === m.id && m.extra && <span className="pay-extra">{m.extra}</span>}</span>
            </label>
          ))}

          <div className="field" style={{ marginTop: 20 }}>
            <label>Бележка към поръчката</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Незадължително" />
          </div>
          <Captcha onToken={onToken} />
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
          <button className="btn btn-brass" onClick={submit} disabled={busy} style={{ width: '100%', justifyContent: 'center', marginTop: 20 }}>{busy ? 'Обработва се…' : 'Потвърди поръчката'}</button>
          <p className="form-note" style={{ marginTop: 14, textAlign: 'center' }}>С потвърждаване приемате <Link to="/stranica/obshti-uslovia" className="link-brass">общите условия</Link>.</p>
        </aside>
      </div>
    </div>
  );
}
