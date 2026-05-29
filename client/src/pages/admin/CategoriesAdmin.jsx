import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';

export default function CategoriesAdmin() {
  const [cats, setCats] = useState([]);
  const load = () => api.categories().then(setCats).catch(() => {});
  useEffect(() => { load(); }, []);
  const del = async (c) => { if (confirm(`Изтриване на „${c.name}"?`)) { await api.deleteCategory(c.id); load(); } };

  return (
    <>
      <div className="admin-head"><h1>Категории</h1>
        <Link to="/admin/kategorii/nova" className="btn btn-brass btn-sm">+ Нова категория</Link>
      </div>
      <div className="admin-card" style={{ maxWidth: 820 }}>
        <table className="admin-table">
          <thead><tr><th>Име</th><th>Slug</th><th>Тип</th><th>HTML дизайн</th><th></th></tr></thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td>{c.slug}</td>
                <td><span className="badge">{c.type === 'blog' ? 'блог' : 'продукти'}</span></td>
                <td>{c.customHtml ? '✓' : '—'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Link className="link-brass" to={`/admin/kategorii/${c.id}`}>Редактирай</Link> · <button className="link-danger" onClick={() => del(c)}>Изтрий</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
