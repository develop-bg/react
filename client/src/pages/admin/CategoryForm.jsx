import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../../api.js';
import { SeoPanel } from '../../components/SeoTools.jsx';

const blank = { name: '', slug: '', type: 'product', description: '', customHtml: '', seo: {} };

export default function CategoryForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id) api.categories().then((list) => {
      const c = list.find((x) => x.id === id);
      if (c) setForm({ ...blank, ...c, seo: c.seo || {} }); else setError('Категорията не е намерена.');
    });
  }, [id]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const save = async () => {
    setError('');
    if (!form.name) { setError('Името е задължително.'); return; }
    setBusy(true);
    try {
      await api.saveCategory({ id: form.id, name: form.name, slug: form.slug, type: form.type, description: form.description, customHtml: form.customHtml, seo: form.seo });
      navigate('/admin/kategorii');
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <>
      <div className="admin-head"><h1>{id ? 'Редакция на категория' : 'Нова категория'}</h1>
        <Link to="/admin/kategorii" className="btn btn-ghost btn-sm">← Назад</Link>
      </div>
      <div className="form-2col">
        <div className="admin-card">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="field"><label>Име *</label><input value={form.name} onChange={set('name')} /></div>
          <div className="field-row">
            <div className="field"><label>URL (slug)</label><input value={form.slug} onChange={set('slug')} placeholder="автоматично" /></div>
            <div className="field"><label>Тип</label>
              <select value={form.type} onChange={set('type')}><option value="product">Продуктова</option><option value="blog">Блог</option></select>
            </div>
          </div>
          <div className="field"><label>Описание</label><textarea value={form.description} onChange={set('description')} /></div>
          <div className="field"><label>Дизайн / HTML за тази категория</label>
            <textarea value={form.customHtml} onChange={set('customHtml')} className="snip-code" placeholder="<div>...</div>  — показва се над продуктите. Може да съдържа [snippet:slug]." />
            <p className="form-note">Този HTML се показва само на страницата на категорията. Поддържа shortcode-ове.</p>
          </div>
          <button className="btn btn-brass" onClick={save} disabled={busy} style={{ marginTop: 10 }}>{busy ? 'Запазване…' : 'Запази'}</button>
        </div>
        <SeoPanel value={form.seo} onChange={(seo) => setForm((f) => ({ ...f, seo }))}
          ctx={{ title: form.name, slug: form.slug, content: form.description + ' ' + form.customHtml, image: '', isContentType: false }}
          pathPrefix="kategoriya/" />
      </div>
    </>
  );
}
