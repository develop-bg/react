import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function UsersAdmin() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'admin' });
  const [error, setError] = useState('');

  const load = () => api.users().then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  const add = async () => {
    setError('');
    if (!form.email || !form.password) { setError('Имейл и парола са задължителни.'); return; }
    try { await api.saveUser(form); setForm({ name: '', email: '', password: '', role: 'admin' }); load(); }
    catch (e) { setError(e.message); }
  };
  const changeRole = async (u, role) => { await api.saveUser({ id: u.id, role }); load(); };
  const resetPass = async (u) => {
    const p = prompt(`Нова парола за ${u.email}:`);
    if (p) { await api.saveUser({ id: u.id, password: p }); alert('Паролата е сменена.'); }
  };
  const del = async (u) => { if (confirm(`Изтриване на ${u.email}?`)) { try { await api.deleteUser(u.id); load(); } catch (e) { alert(e.message); } } };

  const admins = list.filter((u) => u.role === 'admin');
  const customers = list.filter((u) => u.role === 'customer');

  return (
    <>
      <div className="admin-head"><h1>Потребители</h1></div>

      <div className="admin-card" style={{ maxWidth: 760, marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, marginBottom: 12 }}>Нов потребител / администратор</h3>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field-row">
          <div className="field"><label>Име</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="field"><label>Имейл</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        </div>
        <div className="field-row">
          <div className="field"><label>Парола</label><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <div className="field"><label>Роля</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="admin">Администратор (пълен достъп)</option>
              <option value="customer">Клиент (само своите поръчки)</option>
            </select>
          </div>
        </div>
        <button className="btn btn-brass btn-sm" onClick={add}>+ Създай</button>
      </div>

      <div className="admin-card" style={{ maxWidth: 760, marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, marginBottom: 12 }}>Администратори ({admins.length})</h3>
        <table className="admin-table">
          <thead><tr><th>Имейл</th><th>Име</th><th>Роля</th><th></th></tr></thead>
          <tbody>{admins.map((u) => (
            <tr key={u.id}><td>{u.email}</td><td>{u.name}</td>
              <td><select value={u.role} onChange={(e) => changeRole(u, e.target.value)}><option value="admin">Администратор</option><option value="customer">Клиент</option></select></td>
              <td style={{ whiteSpace: 'nowrap' }}><button className="link-brass" onClick={() => resetPass(u)}>Парола</button> · <button className="link-danger" onClick={() => del(u)}>Изтрий</button></td>
            </tr>))}
          </tbody>
        </table>
      </div>

      <div className="admin-card" style={{ maxWidth: 760 }}>
        <h3 style={{ fontSize: 18, marginBottom: 12 }}>Клиенти ({customers.length})</h3>
        {customers.length === 0 ? <p style={{ color: 'var(--muted)' }}>Все още няма клиентски акаунти.</p> : (
          <table className="admin-table">
            <thead><tr><th>Имейл</th><th>Име</th><th></th></tr></thead>
            <tbody>{customers.map((u) => (
              <tr key={u.id}><td>{u.email}</td><td>{u.name}</td>
                <td style={{ whiteSpace: 'nowrap' }}><button className="link-brass" onClick={() => changeRole(u, 'admin')}>Направи админ</button> · <button className="link-danger" onClick={() => del(u)}>Изтрий</button></td>
              </tr>))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
