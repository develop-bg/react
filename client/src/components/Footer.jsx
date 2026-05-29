import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Footer() {
  const [settings, setSettings] = useState({});
  const [cats, setCats] = useState([]);

  useEffect(() => {
    api.settings().then(setSettings).catch(() => {});
    api.categories('?type=product').then(setCats).catch(() => {});
  }, []);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand">
              <span className="brand-name">AQVA Bagno</span>
              <span className="brand-sub">Баня &amp; Кухня</span>
            </div>
            <p style={{ marginTop: 18, maxWidth: 320 }}>
              {settings.tagline || 'Премиум обзавеждане за баня и кухня.'} Подбрани материали,
              италиански дизайн и грижа към детайла.
            </p>
          </div>

          <div>
            <h4>Категории</h4>
            <ul>
              {cats.map((c) => (
                <li key={c.id}>
                  <Link to={`/kategoriya/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Информация</h4>
            <ul>
              <li><Link to="/stranica/za-nas">За нас</Link></li>
              <li><Link to="/stranica/dostavka-i-plashtane">Доставка и плащане</Link></li>
              <li><Link to="/kategoriya/blog">Блог</Link></li>
              <li><Link to="/stranica/obshti-uslovia">Общи условия</Link></li>
            </ul>
          </div>

          <div>
            <h4>Контакти</h4>
            <ul>
              <li>{settings.phone}</li>
              <li>{settings.email}</li>
              <li>{settings.address}</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} AQVA Bagno. Всички права запазени.</span>
          <span>Изработено с React · <Link to="/admin">Администрация</Link></span>
        </div>
      </div>
    </footer>
  );
}
