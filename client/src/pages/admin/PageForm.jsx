import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../../api.js';
import { SeoPanel } from '../../components/SeoTools.jsx';
import BlocksEditor from '../../components/BlocksEditor.jsx';

const blank = { title: '', slug: '', template: 'standard', published: true, isBlog: false, excerpt: '', heroImage: '', content: '', blocks: [], seo: {} };

export default function PageForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id) api.page(id).then((p) => setForm({ ...blank, ...p, heroImage: p.heroImage || '', isBlog: p.categorySlug === 'blog', blocks: p.blocks || [], seo: p.seo || {} }))
      .catch(() => setError('Страницата не е намерена.'));
  }, [id]);

  const set = (k) => (e) => { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setForm((f) => ({ ...f, [k]: v })); };

  const save = async () => {
    setError('');
    if (!form.title) { setError('Заглавието е задължително.'); return; }
    setBusy(true);
    try {
      await api.savePage({
        id: form.id, title: form.title, slug: form.slug, template: form.template,
        published: form.published, excerpt: form.excerpt, heroImage: form.heroImage || null,
        categorySlug: form.isBlog ? 'blog' : null, content: form.content, blocks: form.blocks, seo: form.seo
      });
      navigate('/admin/stranici');
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <>
      <div className="admin-head">
        <h1>{id ? 'Редакция на страница' : 'Нова страница'}</h1>
        <Link to="/admin/stranici" className="btn btn-ghost btn-sm">← Назад</Link>
      </div>

      <div className="form-2col">
        <div className="admin-card">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="field"><label>Заглавие *</label><input value={form.title} onChange={set('title')} /></div>
          <div className="field-row">
            <div className="field"><label>URL адрес (slug)</label><input value={form.slug} onChange={set('slug')} placeholder="автоматично" />
              <p className="form-note">Смяната създава 301 пренасочване.</p></div>
            <div className="field"><label>Шаблон</label>
              <select value={form.template} onChange={set('template')}>
                <option value="standard">Стандартен</option>
                <option value="contact">Контакти</option>
              </select>
            </div>
          </div>
          <div className="field"><label>Кратко описание (excerpt)</label><input value={form.excerpt} onChange={set('excerpt')} /></div>
          <div className="field"><label>Път до заглавно изображение</label><input value={form.heroImage} onChange={set('heroImage')} placeholder="/images/...jpg" /></div>
          <div className="block-card">
            <h3>Блоков builder (по избор)</h3>
            <p className="form-note" style={{ marginTop: -4 }}>Подредете страницата от блокове. Ако добавите блокове, те се показват вместо класическото съдържание отдолу.</p>
            <BlocksEditor blocks={form.blocks} onChange={(blocks) => setForm((f) => ({ ...f, blocks }))} />
          </div>

          <div className="field"><label>Класическо съдържание (HTML)</label>
            <textarea value={form.content} onChange={set('content')} style={{ minHeight: 260, fontFamily: 'monospace', fontSize: 14 }} />
            <p className="form-note">Поддържа &lt;p&gt;, &lt;h2&gt;, &lt;ul&gt;&lt;li&gt;, &lt;strong&gt; и др.</p>
          </div>
          <div className="field" style={{ display: 'flex', gap: 28 }}>
            <label className="chk"><input type="checkbox" checked={form.published} onChange={set('published')} /> Публикувана</label>
            <label className="chk"><input type="checkbox" checked={form.isBlog} onChange={set('isBlog')} /> Блог публикация</label>
          </div>
          <button className="btn btn-brass" onClick={save} disabled={busy} style={{ marginTop: 10 }}>{busy ? 'Запазване…' : 'Запази страницата'}</button>
        </div>

        <SeoPanel value={form.seo} onChange={(seo) => setForm((f) => ({ ...f, seo }))}
          ctx={{ title: form.title, slug: form.slug, content: form.content, image: form.heroImage, isContentType: true }}
          pathPrefix="stranica/" />
      </div>
    </>
  );
}
