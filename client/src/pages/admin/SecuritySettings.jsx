import { useEffect, useState } from 'react';
import { api } from '../../api.js';

const ACTIONS = [['login', 'Вход'], ['register', 'Регистрация'], ['order', 'Поръчка']];

export default function SecuritySettings() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.securityFull().then(setS).catch(() => {}); }, []);
  if (!s) return null;

  const set = (k) => (e) => { const v = e.target.type === 'number' ? Number(e.target.value) : e.target.value; setS({ ...s, [k]: v }); };
  const toggleAction = (a) => { const cur = s.captchaActions || []; setS({ ...s, captchaActions: cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a] }); };

  const save = async () => {
    setBusy(true); setMsg('');
    try { await api.saveSecurity(s); setMsg('Настройките са запазени.'); } catch (e) { setMsg(e.message); }
    setBusy(false);
  };

  const enabled = !!s.captchaSecretKey;

  return (
    <>
      <div className="admin-head"><h1>Сигурност</h1>
        <button className="btn btn-brass btn-sm" onClick={save} disabled={busy}>{busy ? 'Запазване…' : 'Запази'}</button>
      </div>
      {msg && <div className="alert alert-ok">{msg}</div>}

      <div className="admin-card" style={{ maxWidth: 720, marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, marginBottom: 4 }}>Защита от роботи (CAPTCHA)
          <span className="badge" style={{ marginLeft: 10, background: enabled ? 'var(--ok)' : 'var(--muted)', color: '#fff' }}>{enabled ? 'ВКЛ.' : 'ИЗКЛ.'}</span>
        </h3>
        <p className="form-note" style={{ marginTop: 0 }}>Поставете таен ключ → автоматично се включва. Празно → изключено. Препоръка: Cloudflare Turnstile (безплатно, без досадни пъзели).</p>

        <div className="field"><label>Доставчик</label>
          <select value={s.captchaProvider || 'turnstile'} onChange={set('captchaProvider')}>
            <option value="turnstile">Cloudflare Turnstile</option>
            <option value="recaptcha">Google reCAPTCHA v3</option>
          </select>
        </div>
        <div className="field"><label>Site key (публичен ключ)</label><input value={s.captchaSiteKey || ''} onChange={set('captchaSiteKey')} placeholder="поставете тук" /></div>
        <div className="field"><label>Secret key (таен ключ)</label><input type="password" value={s.captchaSecretKey || ''} onChange={set('captchaSecretKey')} placeholder="поставете тук — това включва защитата" /></div>

        {s.captchaProvider === 'recaptcha' && (
          <div className="field"><label>Праг на строгост (0–1) — текущ: {s.captchaThreshold ?? 0.5}</label>
            <input type="range" min="0" max="1" step="0.1" value={s.captchaThreshold ?? 0.5} onChange={set('captchaThreshold')} />
            <p className="form-note">По-високо = по-строго (повече съмнителни заявки се отхвърлят). 0.5 е добра среда.</p>
          </div>
        )}

        <div className="field"><label>Прилагай защитата при:</label>
          <div className="chk-row">
            {ACTIONS.map(([id, label]) => (
              <label key={id} className="chk"><input type="checkbox" checked={(s.captchaActions || []).includes(id)} onChange={() => toggleAction(id)} /> {label}</label>
            ))}
          </div>
        </div>
      </div>

      <div className="admin-card" style={{ maxWidth: 720 }}>
        <h3 style={{ fontSize: 18, marginBottom: 4 }}>Защита от брутфорс</h3>
        <p className="form-note" style={{ marginTop: 0 }}>Заключва акаунт след определен брой грешни опити за вход. Работи автоматично, без да забавя сайта.</p>
        <div className="field-row">
          <div className="field"><label>Макс. грешни опити</label><input type="number" value={s.maxLoginAttempts ?? 5} onChange={set('maxLoginAttempts')} /></div>
          <div className="field"><label>Заключване (минути)</label><input type="number" value={s.lockoutMinutes ?? 15} onChange={set('lockoutMinutes')} /></div>
        </div>
      </div>
    </>
  );
}
