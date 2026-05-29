import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api, money } from '../../api.js';
import { SeoPanel } from '../../components/SeoTools.jsx';

const blank = {
  name: '', slug: '', categorySlug: '', sku: '', price: '', oldPrice: '',
  inStock: true, featured: false, shortDescription: '', description: '',
  image: '', attrsList: [], attributes: [], variations: [], seo: {}
};

// cartesian product of attribute options -> array of option maps
function buildCombos(attributes) {
  let combos = [{}];
  for (const a of attributes) {
    if (!a.name || !a.options.length) continue;
    const next = [];
    for (const c of combos) for (const opt of a.options) next.push({ ...c, [a.name]: opt });
    combos = next;
  }
  return combos.length === 1 && Object.keys(combos[0]).length === 0 ? [] : combos;
}
const sameOpts = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [cats, setCats] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.categories('?type=product').then(setCats).catch(() => {});
    if (id) api.product(id).then((p) => setForm({
      ...blank, ...p, oldPrice: p.oldPrice ?? '', image: p.images?.[0] || '',
      attrsList: p.attrsList || [], attributes: p.attributes || [], variations: p.variations || [], seo: p.seo || {}
    })).catch(() => setError('Продуктът не е намерен.'));
  }, [id]);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
  };

  // --- characteristics (spec table) ---
  const setSpec = (i, key, val) => setForm((f) => { const attrsList = [...f.attrsList]; attrsList[i] = { ...attrsList[i], [key]: val }; return { ...f, attrsList }; });
  const addSpec = () => setForm((f) => ({ ...f, attrsList: [...f.attrsList, { label: '', value: '' }] }));
  const rmSpec = (i) => setForm((f) => ({ ...f, attrsList: f.attrsList.filter((_, x) => x !== i) }));

  // --- variation attributes ---
  const setAttr = (i, key, val) => setForm((f) => {
    const attributes = [...f.attributes];
    attributes[i] = key === 'options' ? { ...attributes[i], options: val.split(',').map((s) => s.trim()).filter(Boolean) } : { ...attributes[i], [key]: val };
    return { ...f, attributes };
  });
  const addAttr = () => setForm((f) => ({ ...f, attributes: [...f.attributes, { name: '', options: [] }] }));
  const rmAttr = (i) => setForm((f) => ({ ...f, attributes: f.attributes.filter((_, x) => x !== i) }));

  // --- generate variations from attributes ---
  const generateVariations = () => {
    const combos = buildCombos(form.attributes);
    const variations = combos.map((opts) => {
      const existing = form.variations.find((v) => sameOpts(v.options, opts));
      return existing || { id: 'v' + Math.random().toString(36).slice(2, 8), options: opts, price: Number(form.price) || 0, oldPrice: '', sku: '', image: '', inStock: true };
    });
    setForm((f) => ({ ...f, variations }));
  };
  const setVar = (i, key, val) => setForm((f) => { const variations = [...f.variations]; variations[i] = { ...variations[i], [key]: val }; return { ...f, variations }; });
  const rmVar = (i) => setForm((f) => ({ ...f, variations: f.variations.filter((_, x) => x !== i) }));

  const save = async () => {
    setError('');
    if (!form.name) { setError('Името е задължително.'); return; }
    setBusy(true);
    try {
      await api.saveProduct({
        id: form.id, name: form.name, slug: form.slug, categorySlug: form.categorySlug, sku: form.sku,
        price: form.price, oldPrice: form.oldPrice === '' ? null : form.oldPrice,
        inStock: form.inStock, featured: form.featured,
        shortDescription: form.shortDescription, description: form.description,
        images: form.image ? [form.image] : [],
        attrsList: form.attrsList.filter((a) => a.label || a.value),
        attributes: form.attributes.filter((a) => a.name && a.options.length),
        variations: form.variations,
        seo: form.seo
      });
      navigate('/admin/produkti');
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <>
      <div className="admin-head">
        <h1>{id ? 'Редакция на продукт' : 'Нов продукт'}</h1>
        <Link to="/admin/produkti" className="btn btn-ghost btn-sm">← Назад</Link>
      </div>

      <div className="form-2col">
        <div className="admin-card">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="field"><label>Име *</label><input value={form.name} onChange={set('name')} /></div>
          <div className="field-row">
            <div className="field"><label>URL адрес (slug)</label><input value={form.slug} onChange={set('slug')} placeholder="автоматично от името" />
              <p className="form-note">Смяната създава автоматично 301 пренасочване от стария адрес.</p></div>
            <div className="field"><label>Арт. № (SKU)</label><input value={form.sku} onChange={set('sku')} /></div>
          </div>
          <div className="field"><label>Категория</label>
            <select value={form.categorySlug} onChange={set('categorySlug')}>
              <option value="">— избери —</option>
              {cats.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          <div className="field-row">
            <div className="field"><label>Базова цена</label><input type="number" value={form.price} onChange={set('price')} /></div>
            <div className="field"><label>Стара цена (промоция)</label><input type="number" value={form.oldPrice} onChange={set('oldPrice')} /></div>
          </div>
          <div className="field"><label>Път до изображение</label>
            <input value={form.image} onChange={set('image')} placeholder="/images/moj-produkt.jpg" />
            <p className="form-note">Сложете файла в <code>client/public/images/</code>.</p>
          </div>
          <div className="field"><label>Кратко описание</label><input value={form.shortDescription} onChange={set('shortDescription')} /></div>
          <div className="field"><label>Пълно описание</label><textarea value={form.description} onChange={set('description')} /></div>

          {/* Characteristics */}
          <div className="field"><label>Характеристики (таблица)</label>
            {form.attrsList.map((a, i) => (
              <div className="attr-editor" key={i}>
                <input placeholder="Етикет (Материал)" value={a.label} onChange={(e) => setSpec(i, 'label', e.target.value)} />
                <input placeholder="Стойност (Дъб)" value={a.value} onChange={(e) => setSpec(i, 'value', e.target.value)} />
                <button onClick={() => rmSpec(i)}>×</button>
              </div>
            ))}
            <button className="btn btn-ghost btn-sm" onClick={addSpec} style={{ marginTop: 6 }}>+ Ред</button>
          </div>

          {/* Variation attributes */}
          <div className="block-card">
            <h3>Опции и варианти</h3>
            <p className="form-note" style={{ marginTop: -4 }}>Напр. „Размер" с опции „60 см, 80 см" и/или „Цвят" с „Бял, Черен". После натиснете „Генерирай".</p>
            {form.attributes.map((a, i) => (
              <div className="attr-editor" key={i}>
                <input placeholder="Име на опция (Размер)" value={a.name} onChange={(e) => setAttr(i, 'name', e.target.value)} />
                <input placeholder="Стойности през запетая (S, M, L)" value={a.options.join(', ')} onChange={(e) => setAttr(i, 'options', e.target.value)} />
                <button onClick={() => rmAttr(i)}>×</button>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={addAttr}>+ Опция</button>
              {form.attributes.length > 0 && <button className="btn btn-sm" onClick={generateVariations}>⟳ Генерирай варианти</button>}
            </div>

            {form.variations.length > 0 && (
              <table className="var-table">
                <thead><tr><th>Вариант</th><th>Цена</th><th>Стара</th><th>SKU</th><th>Изобр.</th><th>Налич.</th><th></th></tr></thead>
                <tbody>
                  {form.variations.map((v, i) => (
                    <tr key={v.id}>
                      <td className="vlabel">{Object.entries(v.options).map(([k, val]) => `${val}`).join(' / ')}</td>
                      <td><input type="number" value={v.price} onChange={(e) => setVar(i, 'price', e.target.value)} /></td>
                      <td><input type="number" value={v.oldPrice ?? ''} onChange={(e) => setVar(i, 'oldPrice', e.target.value)} /></td>
                      <td><input value={v.sku} onChange={(e) => setVar(i, 'sku', e.target.value)} /></td>
                      <td><input value={v.image} onChange={(e) => setVar(i, 'image', e.target.value)} placeholder="/images/..." /></td>
                      <td style={{ textAlign: 'center' }}><input type="checkbox" checked={v.inStock !== false} onChange={(e) => setVar(i, 'inStock', e.target.checked)} /></td>
                      <td><button className="del" onClick={() => rmVar(i)}>×</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="field" style={{ display: 'flex', gap: 28, marginTop: 18 }}>
            <label className="chk"><input type="checkbox" checked={form.inStock} onChange={set('inStock')} /> В наличност</label>
            <label className="chk"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Избран (начална страница)</label>
          </div>

          <button className="btn btn-brass" onClick={save} disabled={busy} style={{ marginTop: 12 }}>
            {busy ? 'Запазване…' : 'Запази продукта'}
          </button>
        </div>

        <SeoPanel value={form.seo} onChange={(seo) => setForm((f) => ({ ...f, seo }))}
          ctx={{ title: form.name, slug: form.slug, content: form.description, image: form.image, isContentType: false }}
          pathPrefix="produkt/" />
      </div>
    </>
  );
}
