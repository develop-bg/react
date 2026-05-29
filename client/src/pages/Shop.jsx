import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';
import { useSite } from '../context/SiteContext.jsx';

export default function Shop() {
  const { slug } = useParams();
  const { renderSnippets } = useSite(); // present on /kategoriya/:slug
  const [products, setProducts] = useState(null);
  const [cats, setCats] = useState([]);
  const [category, setCategory] = useState(null);

  useEffect(() => {
    api.categories('?type=product').then(setCats).catch(() => {});
  }, []);

  useEffect(() => {
    setProducts(null);
    const q = slug ? `?category=${slug}` : '';
    api.products(q).then(setProducts).catch(() => setProducts([]));
    if (slug) api.category(slug).then(setCategory).catch(() => setCategory(null));
    else setCategory(null);
  }, [slug]);

  const title = category ? category.name : 'Всички продукти';
  const desc = category ? category.description : 'Целият каталог на Home Studio — мебели, мивки, смесители, вани и аксесоари.';

  return (
    <div className="container">
      <p className="crumb">
        <Link to="/">Начало</Link> / <Link to="/magazin">Магазин</Link>
        {category && <> / {category.name}</>}
      </p>

      <div className="page-head">
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>

      {category && category.customHtml && (
        <div className="prose cat-html" dangerouslySetInnerHTML={{ __html: renderSnippets(category.customHtml) }} />
      )}

      <div className="shop-layout section-tight" style={{ paddingTop: 10 }}>
        <aside className="filters">
          <h4>Категории</h4>
          <ul>
            <li><Link to="/magazin" className={!slug ? 'active' : ''}>Всички</Link></li>
            {cats.map((c) => (
              <li key={c.id}>
                <Link to={`/kategoriya/${c.slug}`} className={slug === c.slug ? 'active' : ''}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <div>
          {products === null ? (
            <Loader />
          ) : products.length === 0 ? (
            <div className="empty">
              <h2>Няма продукти в тази категория</h2>
              <Link to="/magazin" className="btn btn-ghost">Виж всички</Link>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
