import { useEffect, useRef, useState } from 'react';
import { api } from '../../api.js';

const isImg = (n) => /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(n);

export default function MediaAdmin() {
  const [files, setFiles] = useState([]);
  const [msg, setMsg] = useState('');
  const inputRef = useRef(null);

  const load = () => api.media().then(setFiles).catch(() => {});
  useEffect(() => { load(); }, []);

  const upload = async (file, mode = 'error') => {
    const fd = new FormData(); fd.append('file', file); fd.append('mode', mode);
    const token = localStorage.getItem('aqva_token');
    const res = await fetch('/api/media', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
    const data = await res.json();
    if (res.status === 409) {
      // collision — ask the user whether to replace
      if (confirm(`Файл „${file.name}" вече съществува. Да го заменя?\n\nОК = замяна · Отказ = качване с ново име (-(1))`)) return upload(file, 'replace');
      return upload(file, 'rename');
    }
    if (!res.ok) { setMsg(data.error || 'Грешка при качване.'); return; }
    setMsg(data.replaced ? `Заменен: ${data.name}` : `Качен: ${data.name}`);
    load();
  };

  const onPick = (e) => { const f = e.target.files[0]; if (f) upload(f, 'error'); e.target.value = ''; };
  const del = async (f) => { if (confirm(`Изтриване на „${f.name}"?`)) { await api.deleteMedia(f.name); load(); } };
  const copy = (url) => { navigator.clipboard?.writeText(url); setMsg(`Копиран път: ${url}`); };

  return (
    <>
      <div className="admin-head"><h1>Медия</h1>
        <button className="btn btn-brass btn-sm" onClick={() => inputRef.current?.click()}>+ Качи файл</button>
        <input ref={inputRef} type="file" hidden onChange={onPick} />
      </div>
      {msg && <div className="alert alert-ok">{msg}</div>}
      <p style={{ color: 'var(--ink-soft)', marginBottom: 18, maxWidth: 720 }}>
        Качете изображения или други файлове. Ако качите файл със същото име, ще се появи въпрос дали да го замените — при отказ се добавя <code>-(1)</code>, <code>-(2)</code> и т.н. Използвайте копирания път (напр. <code>/uploads/име.jpg</code>) в продукти, страници и блокове.
      </p>

      {files.length === 0 ? <p style={{ color: 'var(--muted)' }}>Все още няма качени файлове.</p> : (
        <div className="media-grid">
          {files.map((f) => (
            <div className="media-item" key={f.name}>
              {isImg(f.name) ? <img className="media-thumb" src={f.url} alt={f.name} /> : <div className="media-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>файл</div>}
              <div className="media-meta">
                <span className="nm">{f.name}</span>
                <div className="media-actions">
                  <button onClick={() => copy(f.url)}>Копирай път</button>
                  <button onClick={() => del(f)} style={{ color: 'var(--danger)' }}>Изтрий</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
