import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function CategoriesAdmin() {
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState({ name: '', type: 'product', description: '' });
  const [error, setError] = useState('');

  const load = () => api.categories().then(setCats).catch(() => {});
  useEffect(() => { load(); }, []);

  const add = async () => {
    setError('');
    if (!form.name) { setError('Въведете име.'); return; }
    try {
      await api.saveCategory(form);
      setForm({ name: '', type: 'product', description: '' });
      load();
    } catch (e) { setError(e.message); }
  };

  const del = async (c) => {
    if (!confirm(`Изтриване на категория „${c.name}"?`)) return;
    await api.deleteCategory(c.id);
    load();
  };

  return (
    <>
      <div className="admin-head"><h1>Категории</h1></div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32, alignItems: 'start' }}>
        <table className="table">
          <thead><tr><th>Име</th><th>Slug</th><th>Тип</th><th></th></tr></thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td>{c.slug}</td>
                <td><span className="tag gray">{c.type === 'blog' ? 'блог' : 'продукти'}</span></td>
                <td><div className="row-actions"><button className="del" onClick={() => del(c)}>Изтрий</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="admin-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 20, marginBottom: 14 }}>Нова категория</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="field"><label>Име</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="field">
            <label>Тип</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="product">Продуктова</option>
              <option value="blog">Блог</option>
            </select>
          </div>
          <div className="field"><label>Описание</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <button className="btn btn-brass" onClick={add}>Добави категория</button>
        </div>
      </div>
    </>
  );
}
