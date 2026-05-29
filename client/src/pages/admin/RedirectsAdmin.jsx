import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function RedirectsAdmin() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ from: '', to: '', type: 301 });
  const [error, setError] = useState('');

  const load = () => api.redirects().then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  const add = async () => {
    setError('');
    if (!form.from || !form.to) { setError('Попълнете двата адреса.'); return; }
    try { await api.saveRedirect(form); setForm({ from: '', to: '', type: 301 }); load(); }
    catch (e) { setError(e.message); }
  };
  const del = async (id) => { if (confirm('Изтриване на пренасочването?')) { await api.deleteRedirect(id); load(); } };

  return (
    <>
      <div className="admin-head"><h1>Пренасочвания (301/302)</h1></div>
      <p style={{ color: 'var(--ink-soft)', marginBottom: 20, maxWidth: 640 }}>
        Когато смените URL адрес на продукт или страница, тук автоматично се добавя 301 пренасочване, за да не губите SEO позиции и да няма счупени връзки. Можете да добавяте и ръчни пренасочвания.
      </p>

      <div className="admin-card" style={{ maxWidth: 720, marginBottom: 24 }}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field-row">
          <div className="field"><label>От (стар адрес)</label><input value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} placeholder="/produkt/star-adres" /></div>
          <div className="field"><label>Към (нов адрес)</label><input value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} placeholder="/produkt/nov-adres" /></div>
          <div className="field"><label>Тип</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: Number(e.target.value) })}>
              <option value={301}>301 (постоянно)</option>
              <option value={302}>302 (временно)</option>
            </select>
          </div>
        </div>
        <button className="btn btn-brass btn-sm" onClick={add}>+ Добави пренасочване</button>
      </div>

      <div className="admin-card" style={{ maxWidth: 720 }}>
        {list.length === 0 ? <p style={{ color: 'var(--muted)' }}>Няма пренасочвания.</p> : (
          <table className="admin-table">
            <thead><tr><th>От</th><th>Към</th><th>Тип</th><th>Посещения</th><th></th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td>{r.from}</td><td>{r.to}</td>
                  <td>{r.type}{r.auto ? ' (авто)' : ''}</td><td>{r.hits || 0}</td>
                  <td><button className="link-danger" onClick={() => del(r.id)}>Изтрий</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
