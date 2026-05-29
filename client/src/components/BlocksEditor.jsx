import { useState } from 'react';

const TYPES = [['hero', 'Хиро (заглавие+бутон)'], ['text', 'Текст / HTML'], ['image', 'Изображение'], ['columns', 'Колони'], ['gallery', 'Галерия'], ['snippet', 'Сниппет'], ['html', 'Суров HTML']];
const rid = () => 'b' + Math.random().toString(36).slice(2, 8);

function newBlock(type) {
  const base = { id: rid(), type };
  if (type === 'hero') return { ...base, heading: '', subheading: '', image: '', buttonText: '', buttonLink: '/magazin' };
  if (type === 'text') return { ...base, html: '' };
  if (type === 'image') return { ...base, src: '', caption: '', alt: '' };
  if (type === 'columns') return { ...base, columns: [{ html: '' }, { html: '' }] };
  if (type === 'gallery') return { ...base, images: [] };
  if (type === 'snippet') return { ...base, slug: '' };
  return { ...base, code: '' };
}

export default function BlocksEditor({ blocks, onChange }) {
  const [adding, setAdding] = useState('hero');
  const list = blocks || [];
  const update = (i, patch) => onChange(list.map((b, x) => (x === i ? { ...b, ...patch } : b)));
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= list.length) return; const c = [...list]; [c[i], c[j]] = [c[j], c[i]]; onChange(c); };
  const del = (i) => onChange(list.filter((_, x) => x !== i));
  const add = () => onChange([...list, newBlock(adding)]);

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <select value={adding} onChange={(e) => setAdding(e.target.value)} style={{ flex: 1 }}>
          {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button type="button" className="btn btn-sm" onClick={add}>+ Добави блок</button>
      </div>

      {list.length === 0 && <p className="form-note">Няма блокове. Ако оставите празно, се показва класическото съдържание отдолу.</p>}

      {list.map((b, i) => (
        <div className="blk-edit" key={b.id}>
          <div className="blk-edit-head">
            <strong>{(TYPES.find((t) => t[0] === b.type) || [])[1] || b.type}</strong>
            <div className="tools">
              <button type="button" onClick={() => move(i, -1)}>↑</button>
              <button type="button" onClick={() => move(i, 1)}>↓</button>
              <button type="button" onClick={() => del(i)}>×</button>
            </div>
          </div>

          {b.type === 'hero' && (<>
            <div className="field"><label>Заглавие</label><input value={b.heading} onChange={(e) => update(i, { heading: e.target.value })} /></div>
            <div className="field"><label>Подзаглавие</label><input value={b.subheading} onChange={(e) => update(i, { subheading: e.target.value })} /></div>
            <div className="field"><label>Изображение (път)</label><input value={b.image} onChange={(e) => update(i, { image: e.target.value })} placeholder="/uploads/hero.jpg" /></div>
            <div className="field-row">
              <div className="field"><label>Текст на бутон</label><input value={b.buttonText} onChange={(e) => update(i, { buttonText: e.target.value })} /></div>
              <div className="field"><label>Линк на бутон</label><input value={b.buttonLink} onChange={(e) => update(i, { buttonLink: e.target.value })} /></div>
            </div>
          </>)}
          {b.type === 'text' && <div className="field"><label>HTML</label><textarea className="snip-code" value={b.html} onChange={(e) => update(i, { html: e.target.value })} /></div>}
          {b.type === 'image' && (<>
            <div className="field"><label>Път</label><input value={b.src} onChange={(e) => update(i, { src: e.target.value })} placeholder="/uploads/..." /></div>
            <div className="field"><label>Надпис</label><input value={b.caption} onChange={(e) => update(i, { caption: e.target.value })} /></div>
          </>)}
          {b.type === 'columns' && (
            <div className="field"><label>Колони ({b.columns.length})</label>
              <div className="field-row">
                {b.columns.map((c, ci) => (
                  <textarea key={ci} className="snip-code" style={{ minHeight: 90 }} value={c.html}
                    onChange={(e) => update(i, { columns: b.columns.map((x, xi) => xi === ci ? { html: e.target.value } : x) })} placeholder={`Колона ${ci + 1} (HTML)`} />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => update(i, { columns: [...b.columns, { html: '' }] })}>+ Колона</button>
                {b.columns.length > 1 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => update(i, { columns: b.columns.slice(0, -1) })}>− Колона</button>}
              </div>
            </div>
          )}
          {b.type === 'gallery' && <div className="field"><label>Пътища (по един на ред)</label>
            <textarea className="snip-code" value={(b.images || []).join('\n')} onChange={(e) => update(i, { images: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) })} placeholder="/uploads/1.jpg&#10;/uploads/2.jpg" /></div>}
          {b.type === 'snippet' && <div className="field"><label>Slug на сниппет</label><input value={b.slug} onChange={(e) => update(i, { slug: e.target.value })} placeholder="promo-banner" /></div>}
          {b.type === 'html' && <div className="field"><label>HTML код</label><textarea className="snip-code" value={b.code} onChange={(e) => update(i, { code: e.target.value })} /></div>}
        </div>
      ))}
    </div>
  );
}
