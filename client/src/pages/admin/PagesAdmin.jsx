import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';

export default function PagesAdmin() {
  const [pages, setPages] = useState([]);
  const load = () => api.pages().then(setPages).catch(() => {});
  useEffect(() => { load(); }, []);

  const del = async (p) => {
    if (!confirm(`Изтриване на „${p.title}"?`)) return;
    await api.deletePage(p.id);
    load();
  };

  return (
    <>
      <div className="admin-head">
        <h1>Страници</h1>
        <Link to="/admin/stranici/nova" className="btn btn-brass btn-sm">+ Нова страница</Link>
      </div>

      <table className="table">
        <thead>
          <tr><th>Заглавие</th><th>URL</th><th>Тип</th><th>Статус</th><th></th></tr>
        </thead>
        <tbody>
          {pages.map((p) => (
            <tr key={p.id}>
              <td><strong>{p.title}</strong></td>
              <td><Link to={`/stranica/${p.slug}`} target="_blank">/stranica/{p.slug}</Link></td>
              <td><span className="tag gray">{p.categorySlug === 'blog' ? 'блог' : p.template}</span></td>
              <td><span className={`tag ${p.published ? 'ok' : 'gray'}`}>{p.published ? 'публикувана' : 'чернова'}</span></td>
              <td>
                <div className="row-actions">
                  <Link to={`/admin/stranici/${p.id}`}>Редактирай</Link>
                  <button className="del" onClick={() => del(p)}>Изтрий</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
