import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useSite } from '../context/SiteContext.jsx';
import Img from '../components/Img.jsx';
import Loader from '../components/Loader.jsx';
import PageBlocks from '../components/PageBlocks.jsx';

export default function CmsPage() {
  const { slug } = useParams();
  const { renderSnippets } = useSite();
  const [page, setPage] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setPage(null); setMissing(false);
    api.page(slug).then((p) => (p.published ? setPage(p) : setMissing(true))).catch(() => setMissing(true));
  }, [slug]);

  if (missing) return (<div className="container empty"><h2>Страницата не е намерена</h2><Link to="/" className="btn btn-ghost">Начало</Link></div>);
  if (!page) return <Loader />;

  const hasBlocks = Array.isArray(page.blocks) && page.blocks.length > 0;

  return (
    <div className="container">
      <p className="crumb">
        <Link to="/">Начало</Link>
        {page.categorySlug === 'blog' ? <> / <Link to="/kategoriya/blog">Блог</Link></> : null}
        {' '}/ {page.title}
      </p>
      <div className="page-head"><h1>{page.title}</h1>{page.excerpt && <p>{page.excerpt}</p>}</div>
      {page.heroImage && <div className="page-hero"><Img src={page.heroImage} alt={page.title} /></div>}

      <div className="section-tight" style={{ paddingTop: 10 }}>
        {hasBlocks
          ? <PageBlocks blocks={page.blocks} />
          : <div className="prose" dangerouslySetInnerHTML={{ __html: renderSnippets(page.content) }} />}
        {page.template === 'contact' && (
          <div style={{ marginTop: 30, maxWidth: 760 }}><Link to="/magazin" className="btn btn-brass">Разгледай продуктите</Link></div>
        )}
      </div>
    </div>
  );
}
