import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import Img from '../components/Img.jsx';
import Loader from '../components/Loader.jsx';

export default function Blog() {
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    api.pages('?published=true&category=blog').then(setPosts).catch(() => setPosts([]));
  }, []);

  return (
    <div className="container">
      <p className="crumb"><Link to="/">Начало</Link> / Блог</p>
      <div className="page-head">
        <h1>Блог</h1>
        <p>Идеи, тенденции и практични съвети за вашата баня и кухня.</p>
      </div>

      <div className="section-tight" style={{ paddingTop: 10 }}>
        {posts === null ? (
          <Loader />
        ) : posts.length === 0 ? (
          <div className="empty"><h2>Все още няма публикации</h2></div>
        ) : (
          <div className="blog-grid">
            {posts.map((p) => (
              <Link to={`/stranica/${p.slug}`} className="post-card" key={p.id}>
                <div className="media">
                  <Img src={p.heroImage} alt={p.title} />
                </div>
                <div className="body">
                  <h3>{p.title}</h3>
                  <p>{p.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
