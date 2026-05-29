import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../../api.js';
import Img from '../../components/Img.jsx';

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const load = () => api.products().then(setProducts).catch(() => {});
  useEffect(() => { load(); }, []);

  const del = async (p) => {
    if (!confirm(`Изтриване на „${p.name}"?`)) return;
    await api.deleteProduct(p.id);
    load();
  };

  return (
    <>
      <div className="admin-head">
        <h1>Продукти</h1>
        <Link to="/admin/produkti/nov" className="btn btn-brass btn-sm">+ Нов продукт</Link>
      </div>

      <table className="table">
        <thead>
          <tr><th></th><th>Име</th><th>Категория</th><th>Цена</th><th>Наличност</th><th></th></tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td><Img src={p.images?.[0]} alt="" className="thumb-xs" /></td>
              <td>
                <strong>{p.name}</strong>
                {p.featured && <span className="tag" style={{ marginLeft: 8 }}>избран</span>}
              </td>
              <td>{p.categorySlug}</td>
              <td>{money(p.price)}</td>
              <td><span className={`tag ${p.inStock ? 'ok' : 'gray'}`}>{p.inStock ? 'да' : 'не'}</span></td>
              <td>
                <div className="row-actions">
                  <Link to={`/admin/produkti/${p.id}`}>Редактирай</Link>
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
