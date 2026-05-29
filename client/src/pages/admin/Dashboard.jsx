import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../../api.js';

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, pages: 0, categories: 0, orders: 0 });
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    Promise.all([
      api.products(), api.pages(), api.categories(), api.orders()
    ]).then(([p, pg, c, o]) => {
      setStats({ products: p.length, pages: pg.length, categories: c.length, orders: o.length });
      setOrders(o.slice(0, 5));
    }).catch(() => {});
  }, []);

  return (
    <>
      <div className="admin-head">
        <h1>Табло</h1>
        <Link to="/admin/produkti/nov" className="btn btn-brass btn-sm">+ Нов продукт</Link>
      </div>

      <div className="stat-grid">
        <Link to="/admin/produkti" className="stat"><div className="n">{stats.products}</div><div className="l">Продукти</div></Link>
        <Link to="/admin/stranici" className="stat"><div className="n">{stats.pages}</div><div className="l">Страници</div></Link>
        <Link to="/admin/kategorii" className="stat"><div className="n">{stats.categories}</div><div className="l">Категории</div></Link>
        <Link to="/admin/porachki" className="stat"><div className="n">{stats.orders}</div><div className="l">Поръчки</div></Link>
      </div>

      <h2 style={{ fontSize: 24, marginBottom: 16 }}>Последни поръчки</h2>
      {orders.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>Все още няма поръчки.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>№</th><th>Клиент</th><th>Сума</th><th>Статус</th><th>Дата</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.number}</td>
                <td>{o.customer?.name}</td>
                <td>{money(o.total)}</td>
                <td><span className={`tag ${o.status === 'new' ? '' : 'ok'}`}>{o.status}</span></td>
                <td>{new Date(o.createdAt).toLocaleDateString('bg-BG')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
