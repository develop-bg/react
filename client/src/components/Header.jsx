import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';

export default function Header() {
  const { count } = useCart();
  const { isAuthed } = useAuth();
  const [open, setOpen] = useState(false);
  const [cats, setCats] = useState([]);

  useEffect(() => {
    api.categories('?type=product').then(setCats).catch(() => {});
  }, []);

  const close = () => setOpen(false);

  return (
    <header className="header">
      <div className="container header-bar">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-name">Home Studio</span>
          <span className="brand-sub">Обзавеждане за дома</span>
        </Link>

        <nav className={`nav ${open ? 'open' : ''}`}>
          <NavLink to="/magazin" onClick={close}>Магазин</NavLink>
          {cats.slice(0, 3).map((c) => (
            <NavLink key={c.id} to={`/kategoriya/${c.slug}`} onClick={close}>
              {c.name}
            </NavLink>
          ))}
          <NavLink to="/kategoriya/blog" onClick={close}>Блог</NavLink>
          <NavLink to="/stranica/za-nas" onClick={close}>За нас</NavLink>
          <NavLink to="/stranica/kontakti" onClick={close}>Контакти</NavLink>
        </nav>

        <div className="header-actions">
          <Link to={isAuthed ? '/akaunt' : '/vhod'} className="acct-btn" onClick={close}>{isAuthed ? 'Акаунт' : 'Вход'}</Link>
          <Link to="/kolichka" className="cart-btn">
            Количка
            {count > 0 && <span className="cart-count">{count}</span>}
          </Link>
          <button
            className="menu-toggle"
            aria-label="Меню"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? '×' : '☰'}
          </button>
        </div>
      </div>
    </header>
  );
}
