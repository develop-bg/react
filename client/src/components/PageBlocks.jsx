import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext.jsx';
import Img from './Img.jsx';

// Renders a page built from blocks (responsive). Supports html shortcodes via renderSnippets.
export default function PageBlocks({ blocks }) {
  const { renderSnippets, snippets } = useSite();
  if (!Array.isArray(blocks) || !blocks.length) return null;

  return (
    <div className="blocks">
      {blocks.map((b) => {
        switch (b.type) {
          case 'hero':
            return (
              <section className="blk-hero" key={b.id}>
                {b.image && <Img src={b.image} alt={b.heading || ''} />}
                <div className="blk-hero-body">
                  {b.heading && <h2>{b.heading}</h2>}
                  {b.subheading && <p>{b.subheading}</p>}
                  {b.buttonText && <Link to={b.buttonLink || '/magazin'} className="btn btn-brass">{b.buttonText}</Link>}
                </div>
              </section>
            );
          case 'text':
            return <div className="blk-text prose" key={b.id} dangerouslySetInnerHTML={{ __html: renderSnippets(b.html || '') }} />;
          case 'image':
            return (
              <figure className="blk-image" key={b.id}>
                <Img src={b.src} alt={b.alt || b.caption || ''} />
                {b.caption && <figcaption>{b.caption}</figcaption>}
              </figure>
            );
          case 'columns':
            return (
              <div className="blk-columns" key={b.id} style={{ gridTemplateColumns: `repeat(${(b.columns || []).length || 1}, 1fr)` }}>
                {(b.columns || []).map((c, i) => (
                  <div className="prose" key={i} dangerouslySetInnerHTML={{ __html: renderSnippets(c.html || '') }} />
                ))}
              </div>
            );
          case 'gallery':
            return (
              <div className="blk-gallery" key={b.id}>
                {(b.images || []).map((src, i) => <Img key={i} src={src} alt={`Изображение ${i + 1}`} />)}
              </div>
            );
          case 'snippet': {
            const s = snippets.find((x) => x.slug === b.slug && x.kind === 'html');
            return <div className="blk-snippet" key={b.id} dangerouslySetInnerHTML={{ __html: s ? s.code : '' }} />;
          }
          case 'html':
          default:
            return <div className="blk-html" key={b.id} dangerouslySetInnerHTML={{ __html: renderSnippets(b.code || b.html || '') }} />;
        }
      })}
    </div>
  );
}
