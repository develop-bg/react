import { useEffect, useState, Fragment } from 'react';
import { api, money } from '../../api.js';

const STATUSES = [
  { v: 'new', l: 'Нова' },
  { v: 'processing', l: 'Обработва се' },
  { v: 'shipped', l: 'Изпратена' },
  { v: 'done', l: 'Завършена' },
  { v: 'cancelled', l: 'Отказана' }
];

export default function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [open, setOpen] = useState(null);

  const load = () => api.orders().then(setOrders).catch(() => {});
  useEffect(() => { load(); }, []);

  const changeStatus = async (id, status) => {
    await api.updateOrder(id, status);
    load();
  };

  return (
    <>
      <div className="admin-head"><h1>Поръчки</h1></div>

      {orders.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>Все още няма поръчки. Направете тестова поръчка от сайта.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>№</th><th>Клиент</th><th>Телефон</th><th>Сума</th><th>Статус</th><th>Дата</th><th></th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <Fragment key={o.id}>
                <tr>
                  <td>{o.number}</td>
                  <td>{o.customer?.name}</td>
                  <td>{o.customer?.phone}</td>
                  <td>{money(o.total)}</td>
                  <td>
                    <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}
                      style={{ padding: '5px 8px', fontSize: 13, border: '1px solid var(--line)' }}>
                      {STATUSES.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
                    </select>
                  </td>
                  <td>{new Date(o.createdAt).toLocaleString('bg-BG')}</td>
                  <td>
                    <div className="row-actions">
                      <button onClick={() => setOpen(open === o.id ? null : o.id)}>
                        {open === o.id ? 'Скрий' : 'Детайли'}
                      </button>
                    </div>
                  </td>
                </tr>
                {open === o.id && (
                  <tr style={{ background: 'var(--bg-warm)' }}>
                    <td colSpan={7} style={{ background: 'var(--bg-warm)' }}>
                      <div style={{ padding: '6px 4px' }}>
                        <strong>Артикули:</strong>
                        <ul style={{ margin: '8px 0 14px' }}>
                          {o.items.map((i, x) => (
                            <li key={x}>{i.name} × {i.qty} — {money(i.price * i.qty)}</li>
                          ))}
                        </ul>
                        <div><strong>Адрес:</strong> {o.customer?.city} {o.customer?.address}</div>
                        <div><strong>Имейл:</strong> {o.customer?.email || '—'}</div>
                        <div><strong>Плащане:</strong> {o.customer?.payment}</div>
                        {o.note && <div><strong>Бележка:</strong> {o.note}</div>}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
