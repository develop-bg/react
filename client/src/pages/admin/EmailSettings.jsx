import { useEffect, useState } from 'react';
import { api } from '../../api.js';

const TPL = [
  ['confirmSubject', 'confirmBody', 'Потвърждение към клиента (при поръчка)'],
  ['ownerSubject', 'ownerBody', 'Известие към вас (при нова поръчка)'],
  ['statusSubject', 'statusBody', 'Към клиента при смяна на статус']
];

export default function EmailSettings() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.emailSettings().then(setS).catch(() => {}); }, []);
  if (!s) return null;
  const t = s.templates || {};
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  const setT = (k) => (e) => setS({ ...s, templates: { ...t, [k]: e.target.value } });

  const save = async () => {
    setBusy(true); setMsg('');
    try { await api.saveEmail(s); setMsg('Запазено.'); } catch (e) { setMsg(e.message); }
    setBusy(false);
  };
  const enabled = !!s.apiKey;

  return (
    <>
      <div className="admin-head"><h1>Имейли</h1>
        <button className="btn btn-brass btn-sm" onClick={save} disabled={busy}>{busy ? 'Запазване…' : 'Запази'}</button>
      </div>
      {msg && <div className="alert alert-ok">{msg}</div>}

      <div className="admin-card" style={{ maxWidth: 760, marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, marginBottom: 4 }}>Brevo
          <span className="badge" style={{ marginLeft: 10, background: enabled ? 'var(--ok)' : 'var(--muted)', color: '#fff' }}>{enabled ? 'ВКЛ.' : 'ИЗКЛ.'}</span>
        </h3>
        <p className="form-note" style={{ marginTop: 0 }}>Поставете API ключа → изпращането се включва автоматично. Празно → изключено (поръчките пак работят, просто без имейл).</p>
        <div className="field"><label>Brevo API key</label><input type="password" value={s.apiKey || ''} onChange={set('apiKey')} placeholder="xkeysib-..." /></div>
        <div className="field-row">
          <div className="field"><label>Име на подателя</label><input value={s.fromName || ''} onChange={set('fromName')} /></div>
          <div className="field"><label>Имейл на подателя</label><input value={s.fromEmail || ''} onChange={set('fromEmail')} placeholder="no-reply@вашдомейн" /></div>
        </div>
        <div className="field"><label>Имейл за известия към вас (собственик)</label><input value={s.ownerEmail || ''} onChange={set('ownerEmail')} /></div>
        <p className="form-note">Подателят трябва да е верифициран в Brevo (добавете и потвърдете домейна/имейла там).</p>
      </div>

      <div className="admin-card" style={{ maxWidth: 760 }}>
        <h3 style={{ fontSize: 18, marginBottom: 4 }}>Шаблони</h3>
        <p className="form-note" style={{ marginTop: 0 }}>Може да ползвате: {'{number} {name} {email} {phone} {total} {status} {payment} {address} {items}'}</p>
        {TPL.map(([sk, bk, label]) => (
          <div key={sk} style={{ marginBottom: 18 }}>
            <div className="field"><label>{label} — тема</label><input value={t[sk] || ''} onChange={setT(sk)} /></div>
            <div className="field"><label>Съдържание (HTML)</label><textarea className="snip-code" value={t[bk] || ''} onChange={setT(bk)} /></div>
          </div>
        ))}
      </div>
    </>
  );
}
