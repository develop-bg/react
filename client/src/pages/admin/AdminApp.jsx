import { useState, useCallback } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Captcha from '../../components/Captcha.jsx';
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
import UsersAdmin from './UsersAdmin.jsx';
import SecuritySettings from './SecuritySettings.jsx';
import CategoryForm from './CategoryForm.jsx';
import SnippetsAdmin from './SnippetsAdmin.jsx';
import MediaAdmin from './MediaAdmin.jsx';
import EmailSettings from './EmailSettings.jsx';

function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const onToken = useCallback((t) => setCaptcha(t), []);

  const submit = async () => {
    setBusy(true); setError('');
    try { await login(email, password, captcha); }
    catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="brand" style={{ marginBottom: 24 }}>
          <span className="brand-name">Home Studio</span>
          <span className="brand-sub">Администрация</span>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field"><label>Имейл</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        </div>
        <div className="field"><label>Парола</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        </div>
        <Captcha onToken={onToken} />
        <button className="btn btn-brass" onClick={submit} disabled={busy} style={{ width: '100%', justifyContent: 'center' }}>
          {busy ? 'Влизане…' : 'Вход'}
        </button>
        <p className="form-note" style={{ marginTop: 16, textAlign: 'center' }}>
          Демо: <strong>admin@example.com</strong> / <strong>admin</strong> (сменете в seed.js)
        </p>
      </div>
    </div>
  );
}

function NoAccess() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="login-wrap"><div className="login-card">
      <h2 style={{ marginBottom: 12 }}>Няма достъп</h2>
      <p style={{ color: 'var(--ink-soft)', marginBottom: 20 }}>Този акаунт не е администраторски.</p>
      <button className="btn btn-ghost" onClick={() => { logout(); navigate('/admin'); }}>Изход</button>
    </div></div>
  );
}

function Shell() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const out = () => { logout(); navigate('/admin'); };

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="logo">Home Studio · Admin</div>
        <NavLink end to="/admin">Табло</NavLink>
        <NavLink to="/admin/produkti">Продукти</NavLink>
        <NavLink to="/admin/stranici">Страници</NavLink>
        <NavLink to="/admin/kategorii">Категории</NavLink>
        <NavLink to="/admin/mediya">Медия</NavLink>
        <NavLink to="/admin/snippeti">Сниппети</NavLink>
        <NavLink to="/admin/porachki">Поръчки</NavLink>
        <NavLink to="/admin/potrebiteli">Потребители</NavLink>
        <div className="side-sep">Настройки</div>
        <NavLink to="/admin/seo">SEO</NavLink>
        <NavLink to="/admin/magazin">Магазин и плащания</NavLink>
        <NavLink to="/admin/imeyli">Имейли</NavLink>
        <NavLink to="/admin/sigurnost">Сигурност</NavLink>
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
          <Route path="kategorii/nova" element={<CategoryForm />} />
          <Route path="kategorii/:id" element={<CategoryForm />} />
          <Route path="mediya" element={<MediaAdmin />} />
          <Route path="snippeti" element={<SnippetsAdmin />} />
          <Route path="porachki" element={<OrdersAdmin />} />
          <Route path="potrebiteli" element={<UsersAdmin />} />
          <Route path="seo" element={<SeoSettings />} />
          <Route path="magazin" element={<StoreSettings />} />
          <Route path="imeyli" element={<EmailSettings />} />
          <Route path="sigurnost" element={<SecuritySettings />} />
          <Route path="prenasochvania" element={<RedirectsAdmin />} />
        </Routes>
      </main>
    </div>
  );
}

export default function AdminApp() {
  const { isAuthed, isAdmin, ready } = useAuth();
  if (!ready) return null;
  if (!isAuthed) return <Login />;
  if (!isAdmin) return <NoAccess />;
  return <Shell />;
}
