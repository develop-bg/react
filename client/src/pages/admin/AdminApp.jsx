import { useState } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Dashboard from './Dashboard.jsx';
import ProductsAdmin from './ProductsAdmin.jsx';
import ProductForm from './ProductForm.jsx';
import PagesAdmin from './PagesAdmin.jsx';
import PageForm from './PageForm.jsx';
import CategoriesAdmin from './CategoriesAdmin.jsx';
import OrdersAdmin from './OrdersAdmin.jsx';
import SeoSettings from './SeoSettings.jsx';
import StoreSettings from './StoreSettings.jsx';
import RedirectsAdmin from './RedirectsAdmin.jsx';

function Login() {
  const { login } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true); setError('');
    try { await login(password); }
    catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="brand" style={{ marginBottom: 24 }}>
          <span className="brand-name">AQVA Bagno</span>
          <span className="brand-sub">Администрация</span>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field">
          <label>Парола</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            autoFocus
          />
        </div>
        <button className="btn btn-brass" onClick={submit} disabled={busy}
          style={{ width: '100%', justifyContent: 'center' }}>
          {busy ? 'Влизане…' : 'Вход'}
        </button>
        <p className="form-note" style={{ marginTop: 16, textAlign: 'center' }}>
          Демо парола: <strong>admin</strong> (сменете я в server/data/seed.js)
        </p>
      </div>
    </div>
  );
}

function Shell() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const out = () => { logout(); navigate('/admin'); };

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="logo">AQVA · Admin</div>
        <NavLink end to="/admin">Табло</NavLink>
        <NavLink to="/admin/produkti">Продукти</NavLink>
        <NavLink to="/admin/stranici">Страници</NavLink>
        <NavLink to="/admin/kategorii">Категории</NavLink>
        <NavLink to="/admin/porachki">Поръчки</NavLink>
        <div className="side-sep">Настройки</div>
        <NavLink to="/admin/seo">SEO</NavLink>
        <NavLink to="/admin/magazin">Магазин и плащания</NavLink>
        <NavLink to="/admin/prenasochvania">Пренасочвания</NavLink>
        <NavLink to="/" style={{ marginTop: 20 }}>← Към сайта</NavLink>
        <button className="logout" onClick={out}>Изход</button>
      </aside>
      <main className="admin-main">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="produkti" element={<ProductsAdmin />} />
          <Route path="produkti/nov" element={<ProductForm />} />
          <Route path="produkti/:id" element={<ProductForm />} />
          <Route path="stranici" element={<PagesAdmin />} />
          <Route path="stranici/nova" element={<PageForm />} />
          <Route path="stranici/:id" element={<PageForm />} />
          <Route path="kategorii" element={<CategoriesAdmin />} />
          <Route path="porachki" element={<OrdersAdmin />} />
          <Route path="seo" element={<SeoSettings />} />
          <Route path="magazin" element={<StoreSettings />} />
          <Route path="prenasochvania" element={<RedirectsAdmin />} />
        </Routes>
      </main>
    </div>
  );
}

export default function AdminApp() {
  const { isAuthed } = useAuth();
  return isAuthed ? <Shell /> : <Login />;
}
