import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import Img from '../components/Img.jsx';
import Loader from '../components/Loader.jsx';

export default function Home() {
  const [featured, setFeatured] = useState(null);
  const [cats, setCats] = useState([]);

  useEffect(() => {
    api.products('?featured=true').then((all) => setFeatured(all.slice(0, 4))).catch(() => setFeatured([]));
    api.categories('?type=product').then(setCats).catch(() => {});
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow fade-up d1">Премиум баня &amp; кухня</p>
              <h1 className="fade-up d2">
                Банята като <em>убежище</em>, не просто стая.
              </h1>
              <p className="fade-up d3">
                Подбрано обзавеждане от естествени материали — мебели, мивки, смесители и вани,
                създадени да издържат години и да изглеждат безупречно.
              </p>
              <div className="hero-actions fade-up d4">
                <Link to="/magazin" className="btn btn-brass">Разгледай магазина</Link>
                <Link to="/kategoriya/vani-i-dushove" className="btn btn-ghost">Вани и душове</Link>
              </div>
            </div>
            <div className="hero-visual fade-up d3">
              <Img src="/images/hero.svg" alt="Премиум баня AQVA Bagno" />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Разгледай по категория</p>
            <h2>Всичко за перфектната баня</h2>
          </div>
          <Link to="/magazin" className="link-brass">Виж всички продукти →</Link>
        </div>
        <div className="cat-tiles">
          {cats.slice(0, 3).map((c) => (
            <Link key={c.id} to={`/kategoriya/${c.slug}`} className="cat-tile">
              <Img src={`/images/cat-${c.slug}.svg`} alt={c.name} />
              <div className="cat-tile-label">
                <span>Колекция</span>
                <h3>{c.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="section-tight container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Избрани продукти</p>
            <h2>Любимци на сезона</h2>
          </div>
        </div>
        {featured === null ? (
          <Loader />
        ) : (
          <div className="product-grid">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Values */}
      <section className="band section">
        <div className="container">
          <div className="values">
            <div className="value">
              <div className="ico">✦</div>
              <h4>Подбрани материали</h4>
              <p>Естествен камък, ляти материали и санитарна керамика от проверени производители.</p>
            </div>
            <div className="value">
              <div className="ico">↻</div>
              <h4>14 дни връщане</h4>
              <p>Промяна на решението? Връщате продукта без обяснение в рамките на две седмици.</p>
            </div>
            <div className="value">
              <div className="ico">⛟</div>
              <h4>Безплатна доставка</h4>
              <p>За всяка поръчка над 500 лв. до всеки адрес в страната.</p>
            </div>
            <div className="value">
              <div className="ico">✎</div>
              <h4>Консултация за проект</h4>
              <p>Нашите специалисти помагат да проектирате банята си от начало до край.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section container" style={{ textAlign: 'center' }}>
        <p className="eyebrow">Не сте сигурни откъде да започнете?</p>
        <h2 style={{ fontSize: 'clamp(28px,4vw,46px)', maxWidth: 720, margin: '0 auto 26px' }}>
          Прочетете нашите идеи и съвети в блога.
        </h2>
        <Link to="/kategoriya/blog" className="btn">Към блога</Link>
      </section>
    </>
  );
}
