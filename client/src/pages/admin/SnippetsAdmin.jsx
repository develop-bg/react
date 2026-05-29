import { useEffect, useState } from 'react';
import { api } from '../../api.js';

const blank = { name: '', slug: '', kind: 'html', code: '', scope: 'all', targets: '', autoLoad: false, enabled: true };
const SCOPES = [['all', 'Навсякъде'], ['home', 'Начална стр.'], ['shop', 'Магазин'], ['products', 'Продукти'], ['pages', 'Страници'], ['categories', 'Категории'], ['specific', 'Само избрани (по slug)']];

export default function SnippetsAdmin() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');

  const load = () => api.snippetsAll().then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  const edit = (s) => setForm({ ...s, targets: (s.targets || []).join(', ') });
  const reset = () => setForm(blank);
  const save = async () => {
    setError('');
    if (!form.name) { setError('Въведете име.'); return; }
    try {
      await api.saveSnippet({ ...form, targets: form.targets ? form.targets.split(',').map((x) => x.trim()).filter(Boolean) : [] });
      reset(); load();
    } catch (e) { setError(e.message); }
  };
  const del = async (s) => { if (confirm(`Изтриване на „${s.name}"?`)) { await api.deleteSnippet(s.id); reset(); load(); } };

  return (
    <>
      <div className="admin-head"><h1>Сниппети / шорткодове</h1></div>
      <p style={{ color: 'var(--ink-soft)', maxWidth: 720, marginBottom: 20 }}>
        Запазете парче HTML, CSS или JS и го вмъквайте навсякъде със shortcode <code>[snippet:slug]</code> в съдържание, страници, категории или блокове.
        За CSS/JS включете „Авто-зареждане" и изберете къде да важи — така кодът се зарежда само там, където е нужен.
      </p>

      <div className="form-2col">
        <div className="admin-card">
          <h3 style={{ fontSize: 18, marginBottom: 12 }}>{form.id ? 'Редакция' : 'Нов сниппет'}</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="field-row">
            <div className="field"><label>Име</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="field"><label>Slug (за shortcode)</label><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="напр. promo-banner" /></div>
          </div>
          <div className="field-row">
            <div className="field"><label>Тип</label>
              <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}><option value="html">HTML</option><option value="css">CSS</option><option value="js">JavaScript</option></select>
            </div>
            <div className="field"><label>Зарежда се на</label>
              <select value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })}>{SCOPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            </div>
          </div>
          {form.scope === 'specific' && <div className="field"><label>Slug-ове (през запетая)</label><input value={form.targets} onChange={(e) => setForm({ ...form, targets: e.target.value })} placeholder="za-nas, kontakti" /></div>}
          <div className="field"><label>Код</label><textarea className="snip-code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
          <div className="field" style={{ display: 'flex', gap: 24 }}>
            <label className="chk"><input type="checkbox" checked={form.autoLoad} onChange={(e) => setForm({ ...form, autoLoad: e.target.checked })} /> Авто-зареждане (за CSS/JS)</label>
            <label className="chk"><input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} /> Активен</label>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-brass" onClick={save}>{form.id ? 'Запази промените' : 'Създай'}</button>
            {form.id && <button className="btn btn-ghost" onClick={reset}>Нов</button>}
          </div>
        </div>

        <div className="admin-card">
          <h3 style={{ fontSize: 16, marginBottom: 10 }}>Запазени ({list.length})</h3>
          {list.length === 0 ? <p style={{ color: 'var(--muted)' }}>Няма сниппети.</p> : list.map((s) => (
            <div className="blk-edit" key={s.id} style={{ marginBottom: 8 }}>
              <div className="blk-edit-head">
                <div><strong>{s.kind}</strong> · {s.name} {!s.enabled && <em style={{ color: 'var(--muted)' }}>(изкл.)</em>}<br />
                  <code style={{ fontSize: 12 }}>[snippet:{s.slug}]</code></div>
                <div className="tools"><button onClick={() => edit(s)}>✎</button><button onClick={() => del(s)}>×</button></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
