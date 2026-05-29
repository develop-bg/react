import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function SeoSettings() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.seo().then(setS).catch(() => {}); }, []);
  if (!s) return null;

  const set = (k) => (e) => { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setS({ ...s, [k]: v }); };

  const save = async () => {
    setBusy(true); setMsg('');
    try {
      await api.saveSeo({ ...s, socialProfiles: (Array.isArray(s.socialProfiles) ? s.socialProfiles : String(s.socialProfiles).split('\n')).map((x) => x.trim()).filter(Boolean) });
      setMsg('Настройките са запазени.');
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };

  const social = Array.isArray(s.socialProfiles) ? s.socialProfiles.join('\n') : (s.socialProfiles || '');

  return (
    <>
      <div className="admin-head"><h1>SEO настройки</h1>
        <button className="btn btn-brass btn-sm" onClick={save} disabled={busy}>{busy ? 'Запазване…' : 'Запази'}</button>
      </div>
      {msg && <div className="alert alert-ok">{msg}</div>}

      <div className="admin-card" style={{ maxWidth: 760 }}>
        <h3 style={{ fontSize: 18, marginBottom: 14 }}>Основни</h3>
        <div className="field"><label>Адрес на сайта (за canonical и sitemap)</label><input value={s.siteUrl || ''} onChange={set('siteUrl')} placeholder="https://aqvabagno.bg" /></div>
        <div className="field-row">
          <div className="field"><label>Разделител в заглавието</label><input value={s.titleSeparator || ''} onChange={set('titleSeparator')} /></div>
          <div className="field"><label>Шаблон на заглавието</label><input value={s.titleTemplate || ''} onChange={set('titleTemplate')} placeholder="%title% %sep% %sitename%" /></div>
        </div>
        <div className="field"><label>Заглавие на началната страница</label><input value={s.homeTitle || ''} onChange={set('homeTitle')} /></div>
        <div className="field"><label>Описание на началната страница</label><textarea value={s.homeDescription || ''} onChange={set('homeDescription')} /></div>

        <h3 style={{ fontSize: 18, margin: '22px 0 14px' }}>Социални мрежи</h3>
        <div className="field"><label>Изображение по подразбиране за споделяне</label><input value={s.defaultSocialImage || ''} onChange={set('defaultSocialImage')} placeholder="/images/social-default.jpg" /></div>
        <div className="field-row">
          <div className="field"><label>Twitter карта</label>
            <select value={s.twitterCard || 'summary_large_image'} onChange={set('twitterCard')}>
              <option value="summary_large_image">summary_large_image</option>
              <option value="summary">summary</option>
            </select>
          </div>
          <div className="field"><label>Twitter профил</label><input value={s.twitterSite || ''} onChange={set('twitterSite')} placeholder="@aqvabagno" /></div>
        </div>

        <h3 style={{ fontSize: 18, margin: '22px 0 14px' }}>Knowledge Graph (организация)</h3>
        <div className="field-row">
          <div className="field"><label>Тип</label>
            <select value={s.kgType || 'Organization'} onChange={set('kgType')}>
              <option value="Organization">Организация</option>
              <option value="Person">Личност</option>
            </select>
          </div>
          <div className="field"><label>Име</label><input value={s.orgName || ''} onChange={set('orgName')} /></div>
        </div>
        <div className="field"><label>Лого (път)</label><input value={s.orgLogo || ''} onChange={set('orgLogo')} placeholder="/images/logo.png" /></div>
        <div className="field"><label>Социални профили (по един на ред)</label>
          <textarea value={social} onChange={(e) => setS({ ...s, socialProfiles: e.target.value.split('\n') })} placeholder="https://facebook.com/...\nhttps://instagram.com/..." />
        </div>

        <h3 style={{ fontSize: 18, margin: '22px 0 14px' }}>Schema по подразбиране</h3>
        <div className="field-row">
          <div className="field"><label>Продукти</label><input value={s.schemaProductType || 'Product'} onChange={set('schemaProductType')} /></div>
          <div className="field"><label>Блог</label><input value={s.schemaBlogType || 'Article'} onChange={set('schemaBlogType')} /></div>
        </div>

        <h3 style={{ fontSize: 18, margin: '22px 0 14px' }}>robots.txt</h3>
        <div className="field"><textarea value={s.robotsTxt || ''} onChange={set('robotsTxt')} style={{ minHeight: 120, fontFamily: 'monospace', fontSize: 13 }} />
          <p className="form-note">{'{SITEURL}'} се заменя автоматично. Достъпен на /robots.txt, sitemap на /sitemap.xml.</p>
        </div>

        <button className="btn btn-brass" onClick={save} disabled={busy} style={{ marginTop: 8 }}>{busy ? 'Запазване…' : 'Запази настройките'}</button>
      </div>
    </>
  );
}
