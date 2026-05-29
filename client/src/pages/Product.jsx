import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api, money } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Img from '../components/Img.jsx';
import Loader from '../components/Loader.jsx';

export default function Product() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [missing, setMissing] = useState(false);
  const [selected, setSelected] = useState({}); // { attrName: value }

  useEffect(() => {
    setProduct(null); setMissing(false); setQty(1); setAdded(false); setSelected({});
    api.product(slug).then((p) => {
      setProduct(p);
      api.products(`?category=${p.categorySlug}`)
        .then((all) => setRelated(all.filter((x) => x.id !== p.id).slice(0, 4))).catch(() => {});
    }).catch(() => setMissing(true));
  }, [slug]);

  const hasVariations = product && product.attributes && product.attributes.length > 0;
  const allChosen = hasVariations && product.attributes.every((a) => selected[a.name]);

  // Resolve the variation matching the chosen options
  const variation = useMemo(() => {
    if (!hasVariations || !allChosen) return null;
    return (product.variations || []).find((v) =>
      product.attributes.every((a) => v.options[a.name] === selected[a.name])
    ) || null;
  }, [product, selected, hasVariations, allChosen]);

  if (missing) {
    return (
      <div className="container empty">
        <h2>Продуктът не е намерен</h2>
        <Link to="/magazin" className="btn btn-ghost">Към магазина</Link>
      </div>
    );
  }
  if (!product) return <Loader />;

  const activePrice = variation ? variation.price : product.price;
  const activeOld = variation ? variation.oldPrice : product.oldPrice;
  const activeImg = (variation && variation.image) || (product.images && product.images[0]) || '';
  const activeStock = variation ? variation.inStock : product.inStock;
  const onSale = activeOld && activeOld > activePrice;
  const canBuy = activeStock && (!hasVariations || variation);

  const choose = (attr, value) =>
    setSelected((s) => ({ ...s, [attr]: s[attr] === value ? undefined : value }));

  const handleAdd = () => {
    if (!canBuy) return;
    add(product, qty, variation);
    setAdded(true); setTimeout(() => setAdded(false), 2000);
  };
  const buyNow = () => { if (!canBuy) return; add(product, qty, variation); navigate('/kolichka'); };

  return (
    <div className="container">
      <p className="crumb">
        <Link to="/">Начало</Link> / <Link to="/magazin">Магазин</Link> /{' '}
        <Link to={`/kategoriya/${product.categorySlug}`}>категория</Link> / {product.name}
      </p>

      <div className="pd-grid section-tight" style={{ paddingTop: 12 }}>
        <div className="pd-media">
          <Img src={activeImg} alt={product.name} />
        </div>

        <div className="pd-info">
          <p className="eyebrow">{(variation && variation.sku) || product.sku ? `Арт. № ${(variation && variation.sku) || product.sku}` : ''}</p>
          <h1>{product.name}</h1>
          <span className={`stock ${activeStock ? 'in' : 'out'}`}>
            {activeStock ? '● В наличност' : '● Изчерпан'}
          </span>

          <div className="pd-price">
            {onSale && <span className="price-old">{money(activeOld)}</span>}
            {hasVariations && !variation
              ? <span style={{ fontSize: 20, color: 'var(--ink-soft)' }}>от {money(Math.min(...product.variations.map((v) => v.price)))}</span>
              : money(activePrice)}
          </div>

          {hasVariations && product.attributes.map((a) => (
            <div className="field" key={a.name} style={{ marginBottom: 14 }}>
              <label>{a.name}</label>
              <div className="opt-row">
                {a.options.map((opt) => {
                  const active = selected[a.name] === opt;
                  return (
                    <button key={opt} type="button"
                      className={`opt ${active ? 'active' : ''}`}
                      onClick={() => choose(a.name, opt)}>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {hasVariations && !allChosen && <p className="form-note" style={{ marginTop: -4, marginBottom: 18 }}>Изберете опция, за да видите цена и наличност.</p>}

          <p className="pd-desc">{product.description || product.shortDescription}</p>

          {product.attrsList && product.attrsList.length > 0 && (
            <table className="pd-attrs"><tbody>
              {product.attrsList.map((a, i) => (<tr key={i}><td>{a.label}</td><td>{a.value}</td></tr>))}
            </tbody></table>
          )}

          <div className="pd-buy">
            <div className="qty">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="По-малко">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} aria-label="Повече">+</button>
            </div>
            <button className="btn btn-brass" onClick={handleAdd} disabled={!canBuy}>
              {added ? '✓ Добавено' : (hasVariations && !variation ? 'Изберете опция' : 'Добави в количката')}
            </button>
            <button className="btn btn-ghost" onClick={buyNow} disabled={!canBuy}>Купи сега</button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section-tight">
          <div className="section-head"><h2>Подобни продукти</h2></div>
          <div className="product-grid">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
