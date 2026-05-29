import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { api, money } from '../../api.js';
import Loader from '../../components/Loader.jsx';

const STATUS_BG = { new: 'Нова', processing: 'Обработва се', shipped: 'Изпратена', completed: 'Изпълнена', cancelled: 'Отказана' };

export default function Account() {
  const { user, ready, logout, refresh } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', city: '', address: '', password: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (ready && !user) navigate('/vhod');
  }, [ready, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setForm((f) => ({ ...f, name: user.name || '', phone: user.phone || '', city: user.city || '', address: user.address || '' }));
    api.myOrders().then(setOrders).catch(() => setOrders([]));
  }, [user]);

  if (!ready || !user) return <Loader />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const save = async () => {
    setMsg('');
    try {
      const payload = { name: form.name, phone: form.phone, city: form.city, address: form.address };
      if (form.password) payload.password = form.password;
      await api.updateProfile(payload);
      await refresh();
      setForm((f) => ({ ...f, password: '' }));
      setMsg('Данните са запазени.');
    } catch (e) { setMsg(e.message); }
  };

  return (
    <div className="container">
      <div className="page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Моят акаунт</h1>
        <button className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate('/'); }}>Изход</button>
      </div>

      <div className="cart-grid">
        <div>
          <h3 style={{ fontSize: 20, marginBottom: 14 }}>Моите поръчки</h3>
          {orders === null ? <Loader /> : orders.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>Все още нямате поръчки. <Link to="/magazin" className="link-brass">Към магазина →</Link></p>
          ) : (
            <div className="admin-card" style={{ padding: 0 }}>
              <table className="admin-table">
                <thead><tr><th>Поръчка</th><th>Дата</th><th>Сума</th><th>Статус</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.number}</td>
                      <td>{new Date(o.createdAt).toLocaleDateString('bg-BG')}</td>
                      <td>{money(o.total)}</td>
                      <td><span className={`badge status-${o.status}`}>{STATUS_BG[o.status] || o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="summary">
          <h3>Моите данни</h3>
          {msg && <div className="alert alert-ok" style={{ marginBottom: 12 }}>{msg}</div>}
          <div className="field"><label>Имейл</label><input value={user.email} disabled /></div>
          <div className="field"><label>Име</label><input value={form.name} onChange={set('name')} /></div>
          <div className="field"><label>Телефон</label><input value={form.phone} onChange={set('phone')} /></div>
          <div className="field"><label>Град</label><input value={form.city} onChange={set('city')} /></div>
          <div className="field"><label>Адрес</label><input value={form.address} onChange={set('address')} /></div>
          <div className="field"><label>Нова парола</label><input type="password" value={form.password} onChange={set('password')} placeholder="оставете празно, за да не сменяте" /></div>
          <button className="btn btn-brass" onClick={save} style={{ width: '100%', justifyContent: 'center' }}>Запази</button>
        </aside>
      </div>
    </div>
  );
}
