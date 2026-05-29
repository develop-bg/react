import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function StoreSettings() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.storeFull().then(setS).catch(() => api.store().then(setS)); }, []);
  if (!s) return null;

  const set = (k) => (e) => { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setS({ ...s, [k]: v }); };
  const setPay = (i, k, val) => { const payments = [...s.payments]; payments[i] = { ...payments[i], [k]: val }; setS({ ...s, payments }); };
  const zones = s.shippingZones || [];
  const setZone = (i, k, val) => { const z = [...zones]; z[i] = { ...z[i], [k]: k === 'name' ? val : (val === '' ? null : Number(val)) }; setS({ ...s, shippingZones: z }); };
  const addZone = () => setS({ ...s, shippingZones: [...zones, { id: 'z' + Math.random().toString(36).slice(2, 7), name: 'Нова зона', rate: 0, freeOver: null }] });
  const rmZone = (i) => setS({ ...s, shippingZones: zones.filter((_, x) => x !== i) });

  const save = async () => {
    setBusy(true); setMsg('');
    try {
      await api.saveStore({
        ...s,
        shippingZones: zones,
        freeShippingOver: s.freeShippingOver === '' ? null : Number(s.freeShippingOver),
        flatRate: Number(s.flatRate) || 0,
        taxRate: Number(s.taxRate) || 0
      });
      setMsg('Настройките на магазина са запазени.');
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };

  return (
    <>
      <div className="admin-head"><h1>Настройки на магазина</h1>
        <button className="btn btn-brass btn-sm" onClick={save} disabled={busy}>{busy ? 'Запазване…' : 'Запази'}</button>
      </div>
      {msg && <div className="alert alert-ok">{msg}</div>}

      <div className="admin-card" style={{ maxWidth: 760 }}>
        <h3 style={{ fontSize: 18, marginBottom: 14 }}>Валута</h3>
        <div className="field-row">
          <div className="field"><label>Код на валута</label><input value={s.currency || ''} onChange={set('currency')} placeholder="BGN" /></div>
          <div className="field"><label>Символ</label><input value={s.currencySymbol || ''} onChange={set('currencySymbol')} placeholder="лв." /></div>
          <div className="field"><label>Позиция</label>
            <select value={s.currencyPosition || 'after'} onChange={set('currencyPosition')}>
              <option value="after">След сумата (10 лв.)</option>
              <option value="before">Преди сумата (лв.10)</option>
            </select>
          </div>
        </div>

        <h3 style={{ fontSize: 18, margin: '22px 0 14px' }}>Доставка</h3>
        <div className="field-row">
          <div className="field"><label>Стандартна цена на доставка</label><input type="number" value={s.flatRate ?? ''} onChange={set('flatRate')} /></div>
          <div className="field"><label>Безплатна доставка над</label><input type="number" value={s.freeShippingOver ?? ''} onChange={set('freeShippingOver')} placeholder="оставете празно за изкл." /></div>
        </div>
        <label className="chk"><input type="checkbox" checked={!!s.localPickup} onChange={set('localPickup')} /> Позволи вземане от магазина</label>
        {s.localPickup && <div className="field" style={{ marginTop: 10 }}><label>Етикет за вземане</label><input value={s.localPickupLabel || ''} onChange={set('localPickupLabel')} /></div>}

        <h3 style={{ fontSize: 18, margin: '22px 0 14px' }}>Зони на доставка</h3>
        <p className="form-note" style={{ marginTop: 0 }}>Клиентът избира зона при поръчка. „Безпл. над" = безплатна доставка над тази сума (празно = без праг). Ако няма зони, важи стандартната цена горе.</p>
        {zones.map((z, i) => (
          <div className="field-row" key={z.id} style={{ alignItems: 'flex-end' }}>
            <div className="field" style={{ flex: 2 }}><label>Име на зона</label><input value={z.name} onChange={(e) => setZone(i, 'name', e.target.value)} /></div>
            <div className="field"><label>Цена</label><input type="number" value={z.rate ?? ''} onChange={(e) => setZone(i, 'rate', e.target.value)} /></div>
            <div className="field"><label>Безпл. над</label><input type="number" value={z.freeOver ?? ''} onChange={(e) => setZone(i, 'freeOver', e.target.value)} /></div>
            <button className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }} onClick={() => rmZone(i)}>×</button>
          </div>
        ))}
        <button className="btn btn-ghost btn-sm" onClick={addZone} style={{ marginBottom: 8 }}>+ Зона</button>

        <h3 style={{ fontSize: 18, margin: '22px 0 14px' }}>Данък (ДДС)</h3>
        <label className="chk"><input type="checkbox" checked={!!s.taxEnabled} onChange={set('taxEnabled')} /> Включи данък</label>
        {s.taxEnabled && (
          <div className="field-row" style={{ marginTop: 10 }}>
            <div className="field"><label>Ставка %</label><input type="number" value={s.taxRate ?? ''} onChange={set('taxRate')} /></div>
            <div className="field" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <label className="chk"><input type="checkbox" checked={!!s.pricesIncludeTax} onChange={set('pricesIncludeTax')} /> Цените са с включен данък</label>
            </div>
          </div>
        )}

        <h3 style={{ fontSize: 18, margin: '22px 0 14px' }}>Методи на плащане</h3>
        {(s.payments || []).map((p, i) => (
          <div className="block-card" key={p.id}>
            <label className="chk" style={{ fontWeight: 600 }}>
              <input type="checkbox" checked={!!p.enabled} onChange={(e) => setPay(i, 'enabled', e.target.checked)} /> {p.title}
            </label>
            {p.enabled && (
              <div style={{ marginTop: 12 }}>
                <div className="field"><label>Заглавие (показва се на клиента)</label><input value={p.title || ''} onChange={(e) => setPay(i, 'title', e.target.value)} /></div>
                <div className="field"><label>Описание</label><input value={p.description || ''} onChange={(e) => setPay(i, 'description', e.target.value)} /></div>
                {p.id === 'bank' && <div className="field"><label>Данни за превод (IBAN и др.)</label><textarea value={p.extra || ''} onChange={(e) => setPay(i, 'extra', e.target.value)} /></div>}
                {p.id === 'cod' && <div className="field"><label>Допълнителен текст</label><input value={p.extra || ''} onChange={(e) => setPay(i, 'extra', e.target.value)} /></div>}
                {p.id === 'card' && (
                  <>
                    <div className="field"><label>Stripe Publishable Key</label><input value={p.stripePublishableKey || ''} onChange={(e) => setPay(i, 'stripePublishableKey', e.target.value)} placeholder="pk_live_..." /></div>
                    <div className="field"><label>Stripe Secret Key</label><input value={p.stripeSecretKey || ''} onChange={(e) => setPay(i, 'stripeSecretKey', e.target.value)} placeholder="sk_live_..." type="password" /></div>
                    <p className="form-note">⚠️ Реалното таксуване на карти изисква тези ключове + сървърна интеграция със Stripe. Полетата подготвят това; засега методът само записва избора при поръчка.</p>
                  </>
                )}
                {p.id === 'paypal' && <div className="field"><label>PayPal имейл</label><input value={p.paypalEmail || ''} onChange={(e) => setPay(i, 'paypalEmail', e.target.value)} /></div>}
              </div>
            )}
          </div>
        ))}

        <button className="btn btn-brass" onClick={save} disabled={busy} style={{ marginTop: 8 }}>{busy ? 'Запазване…' : 'Запази настройките'}</button>
      </div>
    </>
  );
}
