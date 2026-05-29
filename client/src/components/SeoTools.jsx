import { useSite } from '../context/SiteContext.jsx';

const wordCount = (t) => (t ? t.trim().split(/\s+/).filter(Boolean).length : 0);
const strip = (h = '') => h.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const has = (hay, needle) => needle && hay.toLowerCase().includes(needle.toLowerCase());

// RankMath-style on-page analysis
export function analyzeSeo({ focusKeyword = '', title = '', description = '', slug = '', content = '', hasImage = false, isContentType = true }) {
  const kw = focusKeyword.trim();
  const text = strip(content);
  const words = wordCount(text);
  const checks = [
    { ok: !!kw, label: 'Зададена фокус ключова дума', w: 1 },
    { ok: has(title, kw), label: 'Ключовата дума е в SEO заглавието', w: 2 },
    { ok: has(description, kw), label: 'Ключовата дума е в мета описанието', w: 1 },
    { ok: has(slug, kw) || has(slug.replace(/-/g, ' '), kw), label: 'Ключовата дума е в URL адреса', w: 1 },
    { ok: has(text, kw), label: 'Ключовата дума се среща в съдържанието', w: 1 },
    { ok: title.length >= 15 && title.length <= 60, label: 'Дължина на заглавието 15–60 знака', w: 1 },
    { ok: description.length >= 50 && description.length <= 160, label: 'Дължина на описанието 50–160 знака', w: 1 },
    { ok: hasImage, label: 'Има изображение за социални мрежи', w: 1 }
  ];
  if (isContentType) checks.push({ ok: words >= 300, label: 'Съдържание поне 300 думи', w: 1 });

  const total = checks.reduce((s, c) => s + c.w, 0);
  const got = checks.reduce((s, c) => s + (c.ok ? c.w : 0), 0);
  return { score: Math.round((got / total) * 100), checks };
}

export function scoreColor(s) { return s >= 80 ? 'var(--ok)' : s >= 50 ? '#b8860b' : 'var(--danger)'; }

export function SerpPreview({ title, description, slug, pathPrefix = '' }) {
  const { seo, settings } = useSite();
  const sep = (seo && seo.titleSeparator) || '–';
  const site = (settings && settings.siteName) || 'Home Studio';
  const base = ((seo && seo.siteUrl) || 'https://example.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const fullTitle = title ? `${title} ${sep} ${site}` : site;
  return (
    <div className="serp">
      <div className="serp-url">{base} › {pathPrefix}{slug || '...'}</div>
      <div className="serp-title">{fullTitle}</div>
      <div className="serp-desc">{description || 'Добавете мета описание, за да контролирате как изглежда страницата в Google.'}</div>
    </div>
  );
}

const SCHEMA_TYPES = ['Product', 'Article', 'BlogPosting', 'NewsArticle', 'WebPage', 'AboutPage', 'ContactPage', 'FAQPage', 'Service', 'LocalBusiness', 'Review', 'Event'];
const ADV_ROBOTS = ['noarchive', 'nosnippet', 'noimageindex', 'notranslate'];

export function SeoPanel({ value, onChange, ctx, pathPrefix = '' }) {
  const seo = value || {};
  const set = (k, v) => onChange({ ...seo, [k]: v });
  const toggleAdv = (r) => {
    const cur = seo.advancedRobots || [];
    set('advancedRobots', cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r]);
  };
  const a = analyzeSeo({
    focusKeyword: seo.focusKeyword, title: seo.title || ctx.title, description: seo.description,
    slug: ctx.slug, content: ctx.content, hasImage: !!(seo.ogImage || ctx.image), isContentType: ctx.isContentType !== false
  });

  return (
    <div className="seo-panel">
      <div className="seo-head">
        <h3>SEO</h3>
        <span className="seo-score" style={{ background: scoreColor(a.score) }}>{a.score}/100</span>
      </div>

      <SerpPreview title={seo.title || ctx.title} description={seo.description} slug={ctx.slug} pathPrefix={pathPrefix} />

      <div className="field"><label>Фокус ключова дума</label>
        <input value={seo.focusKeyword || ''} onChange={(e) => set('focusKeyword', e.target.value)} placeholder="напр. смесител за баня" />
      </div>

      <ul className="seo-checks">
        {a.checks.map((c, i) => (
          <li key={i} className={c.ok ? 'ok' : 'no'}><span>{c.ok ? '✓' : '○'}</span>{c.label}</li>
        ))}
      </ul>

      <div className="field"><label>SEO заглавие <em className="cnt">{(seo.title || '').length}/60</em></label>
        <input value={seo.title || ''} onChange={(e) => set('title', e.target.value)} placeholder={ctx.title} />
      </div>
      <div className="field"><label>Мета описание <em className="cnt">{(seo.description || '').length}/160</em></label>
        <textarea value={seo.description || ''} onChange={(e) => set('description', e.target.value)} style={{ minHeight: 70 }} />
      </div>
      <div className="field"><label>Каноничен URL (canonical)</label>
        <input value={seo.canonical || ''} onChange={(e) => set('canonical', e.target.value)} placeholder="оставете празно за автоматичен" />
      </div>

      <div className="field"><label>Schema тип (структурирани данни)</label>
        <select value={seo.schemaType || ''} onChange={(e) => set('schemaType', e.target.value)}>
          {SCHEMA_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="field"><label>Robots</label>
        <div className="chk-row">
          <label className="chk"><input type="checkbox" checked={!!seo.robotsNoindex} onChange={(e) => set('robotsNoindex', e.target.checked)} /> noindex (скрий от търсачки)</label>
          <label className="chk"><input type="checkbox" checked={!!seo.robotsNofollow} onChange={(e) => set('robotsNofollow', e.target.checked)} /> nofollow</label>
        </div>
        <div className="chk-row" style={{ marginTop: 8 }}>
          {ADV_ROBOTS.map((r) => (
            <label key={r} className="chk"><input type="checkbox" checked={(seo.advancedRobots || []).includes(r)} onChange={() => toggleAdv(r)} /> {r}</label>
          ))}
        </div>
      </div>

      <details className="seo-social">
        <summary>Социални мрежи (Open Graph / Twitter)</summary>
        <div className="field"><label>Изображение за споделяне (път)</label>
          <input value={seo.ogImage || ''} onChange={(e) => set('ogImage', e.target.value)} placeholder="/images/social-...jpg" />
        </div>
        <div className="field"><label>Заглавие за споделяне</label>
          <input value={seo.ogTitle || ''} onChange={(e) => set('ogTitle', e.target.value)} placeholder="по подразбиране = SEO заглавието" />
        </div>
        <div className="field"><label>Описание за споделяне</label>
          <textarea value={seo.ogDescription || ''} onChange={(e) => set('ogDescription', e.target.value)} style={{ minHeight: 60 }} />
        </div>
      </details>
    </div>
  );
}
