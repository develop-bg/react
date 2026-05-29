// Initial content for the shop. On first run this is written to data/db.json.
// Edit later from the Admin panel (or change here + delete db.json to reseed).

export const seed = {
  settings: {
    siteName: 'Home Studio',
    tagline: 'Обзавеждане за баня и кухня',
    phone: '+359 2 000 0000',
    email: 'info@example.com',
    address: 'ул. „Примерна" 1, София',
    adminPassword: 'admin', // change me — used to create the admin account on first run
    adminEmail: 'admin@example.com' // the admin account's login email
  },

  // ---------- Global SEO settings (RankMath-style Titles & Meta + Knowledge Graph) ----------
  seo: {
    siteUrl: 'http://localhost:4000',         // base used for canonicals + sitemap (set to your real domain)
    titleSeparator: '–',
    titleTemplate: '%title% %sep% %sitename%', // %title% %sep% %sitename%
    homeTitle: 'Home Studio — Обзавеждане за баня и кухня',
    homeDescription: 'Мебели за баня, мивки, смесители, вани и аксесоари за вашия дом. Качество и доставка в цяла България.',
    defaultSocialImage: '/images/social-default.jpg',
    twitterCard: 'summary_large_image',
    twitterSite: '@homestudio',
    // Knowledge Graph
    kgType: 'Organization',                    // 'Organization' | 'Person'
    orgName: 'Home Studio',
    orgLogo: '/images/logo.png',
    socialProfiles: [
      'https://www.facebook.com/homestudio',
      'https://www.instagram.com/homestudio'
    ],
    // robots.txt ( {SITEURL} is replaced at runtime )
    robotsTxt: 'User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: {SITEURL}/sitemap.xml',
    // default per-type schema
    schemaProductType: 'Product',
    schemaBlogType: 'Article',
    schemaPageType: 'WebPage'
  },

  // ---------- Store settings (WooCommerce-style) ----------
  store: {
    currency: 'BGN',
    currencySymbol: 'лв.',
    currencyPosition: 'after',                 // 'before' | 'after'
    freeShippingOver: 500,
    flatRate: 15,
    localPickup: true,
    localPickupLabel: 'Вземане от магазина (безплатно)',
    // Delivery zones (WooCommerce-style). Customer picks one at checkout; rate 0 above freeOver.
    shippingZones: [
      { id: 'z1', name: 'София град', rate: 6, freeOver: 300 },
      { id: 'z2', name: 'Страната (до офис на куриер)', rate: 8, freeOver: 400 },
      { id: 'z3', name: 'Страната (до адрес)', rate: 12, freeOver: 500 }
    ],
    taxEnabled: false,
    taxRate: 20,
    pricesIncludeTax: true,
    payments: [
      { id: 'cod',  enabled: true,  title: 'Наложен платеж', description: 'Плащате в брой на куриера при доставка.', extra: '' },
      { id: 'bank', enabled: true,  title: 'Банков превод',   description: 'Ще получите данни за превод по имейл.',   extra: 'IBAN: BG00 EXMP 0000 0000 0000 00\nПолучател: Home Studio EOOD' },
      { id: 'card', enabled: false, title: 'Кредитна / дебитна карта', description: 'Сигурно плащане с карта (Stripe).', stripePublishableKey: '', stripeSecretKey: '' },
      { id: 'paypal', enabled: false, title: 'PayPal', description: 'Плащане чрез PayPal.', paypalEmail: '' }
    ]
  },

  // ---------- Security / captcha ----------
  // Leave captcha keys empty = OFF. Paste keys in Admin → Сигурност to turn it ON.
  security: {
    captchaProvider: 'turnstile',   // 'turnstile' (Cloudflare, recommended) | 'recaptcha' (Google v3)
    captchaSiteKey: '',
    captchaSecretKey: '',
    captchaThreshold: 0.5,          // only used by reCAPTCHA v3 (0–1; higher = stricter)
    captchaActions: ['login', 'register', 'order'],
    maxLoginAttempts: 5,            // lock an email after this many failed logins
    lockoutMinutes: 15
  },

  // ---------- Email (Brevo) ----------
  // Leave apiKey empty = OFF. Add it in Admin → Имейли (or set env BREVO_API_KEY) to turn on.
  email: {
    provider: 'brevo',
    apiKey: '',
    fromName: 'Home Studio',
    fromEmail: 'no-reply@example.com',
    ownerEmail: 'orders@example.com',
    templates: {
      confirmSubject: 'Поръчка {number} е приета',
      confirmBody: '<h2>Благодарим за поръчката, {name}!</h2><p>Получихме поръчка <strong>{number}</strong>.</p>{items}<p>Плащане: {payment}</p><p>Доставка до: {address}</p>',
      ownerSubject: 'Нова поръчка {number}',
      ownerBody: '<h2>Нова поръчка {number}</h2><p>Клиент: {name} ({email}, {phone})</p><p>Адрес: {address}</p>{items}<p>Плащане: {payment}</p>',
      statusSubject: 'Поръчка {number}: {status}',
      statusBody: '<h2>Поръчка {number}</h2><p>Здравейте, {name}. Новият статус е: <strong>{status}</strong>.</p>{items}'
    }
  },

  users: [],

  categories: [
    { id: 'c1', slug: 'mebeli-za-banya', name: 'Мебели за баня', type: 'product', description: 'Шкафове, огледала и системи за съхранение с премиум завършек.' },
    { id: 'c2', slug: 'mivki', name: 'Мивки', type: 'product', description: 'Мивки от естествен камък, керамика и композитни материали.' },
    { id: 'c3', slug: 'smesiteli', name: 'Смесители', type: 'product', description: 'Дизайнерски смесители за мивка, вана и душ.' },
    { id: 'c4', slug: 'vani-i-dushove', name: 'Вани и душове', type: 'product', description: 'Свободностоящи вани и душ системи за спокойствие у дома.' },
    { id: 'c5', slug: 'aksesoari', name: 'Аксесоари', type: 'product', description: 'Финалните детайли, които правят банята завършена.' },
    { id: 'c6', slug: 'blog', name: 'Блог', type: 'blog', description: 'Идеи, тенденции и съвети за вашата баня.' }
  ],

  products: [
    {
      id: 'p1', slug: 'shkaf-toscana',
      name: 'Шкаф за баня „Toscana"',
      categorySlug: 'mebeli-za-banya',
      sku: 'TSC-OAK',
      price: 1290, oldPrice: 1490,
      inStock: true, featured: true,
      shortDescription: 'Окачен шкаф с две чекмеджета и интегрирана мивка от ляти материали.',
      description: 'Шкафът „Toscana" съчетава топлината на дъбов фурнир с минималистична италианска линия. Двете плавно прибиращи се чекмеджета предлагат щедро пространство, а интегрираната мивка от ляти материали се почиства без усилие. Окаченият монтаж създава усещане за лекота и визуално разширява банята.',
      images: ['/images/p-toscana.svg'],
      attributes: [
        { name: 'Размер', options: ['60 см', '80 см', '100 см'] }
      ],
      variations: [
        { id: 'v1a', options: { 'Размер': '60 см' }, price: 1090, oldPrice: 1290, sku: 'TSC-OAK-60', image: '', inStock: true },
        { id: 'v1b', options: { 'Размер': '80 см' }, price: 1290, oldPrice: 1490, sku: 'TSC-OAK-80', image: '', inStock: true },
        { id: 'v1c', options: { 'Размер': '100 см' }, price: 1540, oldPrice: 1740, sku: 'TSC-OAK-100', image: '', inStock: true }
      ],
      attrsList: [
        { label: 'Материал', value: 'Дъбов фурнир / ляти материали' },
        { label: 'Монтаж', value: 'Окачен' },
        { label: 'Гаранция', value: '5 години' }
      ],
      seo: { focusKeyword: 'шкаф за баня', schemaType: 'Product' }
    },
    {
      id: 'p2', slug: 'ogledalen-shkaf-lumiere',
      name: 'Огледален шкаф „Lumière" с LED',
      categorySlug: 'mebeli-za-banya',
      sku: 'LUM-LED-70',
      price: 540, oldPrice: null,
      inStock: true, featured: true,
      shortDescription: 'Огледален шкаф с топло-бяло LED осветление и сензор за движение.',
      description: 'Огледалният шкаф „Lumière" добавя светлина и пространство за съхранение в едно. Периметърното LED осветление с регулируема температура осигурява перфектна светлина за грим и бръснене, а сензорът за движение пести енергия. Зад огледалото се крият три рафта от закалено стъкло.',
      images: ['/images/p-lumiere.svg'],
      attributes: [], variations: [],
      attrsList: [
        { label: 'Ширина', value: '70 см' },
        { label: 'Осветление', value: 'LED, регулируема температура' },
        { label: 'Функции', value: 'Сензор за движение, антифог' }
      ],
      seo: {}
    },
    {
      id: 'p3', slug: 'mivka-pietra',
      name: 'Мивка от естествен камък „Pietra"',
      categorySlug: 'mivki',
      sku: 'PTR-STONE',
      price: 690, oldPrice: null,
      inStock: true, featured: true,
      shortDescription: 'Ръчно изработена мивка от естествен травертин.',
      description: 'Всяка мивка „Pietra" е уникална — изваяна на ръка от блок естествен травертин, със собствена структура и нюанси. Импрегнираното покритие я предпазва от петна, а топлата каменна повърхност внася природа в банята.',
      images: ['/images/p-pietra.svg'],
      attributes: [], variations: [],
      attrsList: [
        { label: 'Материал', value: 'Естествен травертин' },
        { label: 'Диаметър', value: '42 см' },
        { label: 'Монтаж', value: 'Върху плот' }
      ],
      seo: {}
    },
    {
      id: 'p4', slug: 'mivka-bianco',
      name: 'Керамична мивка „Bianco"',
      categorySlug: 'mivki',
      sku: 'BNC-CER-55',
      price: 320, oldPrice: 380,
      inStock: true, featured: false,
      shortDescription: 'Класическа правоъгълна керамична мивка с тънки ръбове.',
      description: 'Мивката „Bianco" е дискретна класика — фина бяла керамика с прецизни тънки ръбове и устойчиво на надраскване глазурно покритие. Подходяща за вграждане върху всякакъв плот.',
      images: ['/images/p-bianco.svg'],
      attributes: [], variations: [],
      attrsList: [
        { label: 'Материал', value: 'Санитарна керамика' },
        { label: 'Размери', value: '55 × 38 см' },
        { label: 'Покритие', value: 'Антибактериална глазура' }
      ],
      seo: {}
    },
    {
      id: 'p5', slug: 'smesitel-aqua-pro',
      name: 'Смесител за мивка „Aqua Pro"',
      categorySlug: 'smesiteli',
      sku: 'AQP',
      price: 245, oldPrice: 290,
      inStock: true, featured: true,
      shortDescription: 'Висок дизайнерски смесител с керамичен механизъм. Избор от цвят.',
      description: 'Смесителят „Aqua Pro" е силен дизайнерски акцент. Керамичният картуш гарантира плавно управление и дълъг живот, а аераторът намалява разхода на вода без компромис с налягането. Предлага се в няколко покрития.',
      images: ['/images/p-aquapro.svg'],
      attributes: [
        { name: 'Цвят', options: ['Черен мат', 'Хром', 'Четкан никел'] }
      ],
      variations: [
        { id: 'v5a', options: { 'Цвят': 'Черен мат' }, price: 245, oldPrice: 290, sku: 'AQP-BLK', image: '/images/p-aquapro.svg', inStock: true },
        { id: 'v5b', options: { 'Цвят': 'Хром' }, price: 219, oldPrice: 260, sku: 'AQP-CHR', image: '', inStock: true },
        { id: 'v5c', options: { 'Цвят': 'Четкан никел' }, price: 269, oldPrice: null, sku: 'AQP-NCK', image: '', inStock: false }
      ],
      attrsList: [
        { label: 'Механизъм', value: 'Керамичен картуш' },
        { label: 'Гаранция', value: '7 години' }
      ],
      seo: { focusKeyword: 'смесител за баня' }
    },
    {
      id: 'p6', slug: 'dush-sistema-pioggia',
      name: 'Душ система „Pioggia" хром',
      categorySlug: 'vani-i-dushove',
      sku: 'PGG-CHR',
      price: 870, oldPrice: null,
      inStock: true, featured: false,
      shortDescription: 'Душ система с дъждовна глава 25 см и ръчен душ.',
      description: 'Системата „Pioggia" пресъздава усещането за топъл дъжд. Свръхтънката глава от 25 см, термостатичният смесител със защита от попарване и ръчният душ с три струи правят всеки душ ритуал.',
      images: ['/images/p-pioggia.svg'],
      attributes: [], variations: [],
      attrsList: [
        { label: 'Глава', value: 'Ø 25 см, дъждовен ефект' },
        { label: 'Смесител', value: 'Термостатичен' },
        { label: 'Покритие', value: 'Полиран хром' }
      ],
      seo: {}
    },
    {
      id: 'p7', slug: 'vana-ovale',
      name: 'Свободностояща вана „Ovale"',
      categorySlug: 'vani-i-dushove',
      sku: 'OVL-170',
      price: 2450, oldPrice: null,
      inStock: true, featured: true,
      shortDescription: 'Свободностояща вана от ляти материали с матово покритие.',
      description: 'Скулптурна свободностояща вана „Ovale", изработена от ляти минерални материали с топла на допир матова повърхност. Дълбокото корито позволява пълно потапяне, а тънките стени задържат топлината по-дълго.',
      images: ['/images/p-ovale.svg'],
      attributes: [], variations: [],
      attrsList: [
        { label: 'Дължина', value: '170 см' },
        { label: 'Материал', value: 'Минерални ляти материали' },
        { label: 'Покритие', value: 'Матово бяло' }
      ],
      seo: {}
    },
    {
      id: 'p8', slug: 'aksesoari-nero',
      name: 'Комплект аксесоари „Nero"',
      categorySlug: 'aksesoari',
      sku: 'NRO-SET',
      price: 130, oldPrice: null,
      inStock: true, featured: false,
      shortDescription: 'Пет елемента в черен мат: закачалки, поставка и държач.',
      description: 'Комплектът „Nero" обединява банята с пет аксесоара в единен черен мат финиш — две закачалки, държач за хавлия, поставка за сапун и държач за тоалетна хартия. Монтаж без пробиване като опция.',
      images: ['/images/p-nero.svg'],
      attributes: [], variations: [],
      attrsList: [
        { label: 'Елементи', value: '5 части' },
        { label: 'Цвят', value: 'Черен мат' },
        { label: 'Монтаж', value: 'С винтове или лепило' }
      ],
      seo: {}
    }
  ],

  pages: [
    {
      id: 'pg1', slug: 'za-nas', title: 'За нас', template: 'standard', published: true,
      excerpt: 'Историята зад Home Studio.',
      heroImage: '/images/page-about.svg',
      content: '<p>Home Studio е примерен магазин за обзавеждане на баня и кухня. Този текст е шаблонен — заменете го с историята на вашата фирма от админ панела.</p>\n<h2>Какво ни отличава</h2>\n<p>Опишете тук какво отличава вашата компания — асортимент, качество, обслужване. Това е примерно съдържание, което можете да редактирате.</p>\n<h2>Шоурум и онлайн</h2>\n<p>Добавете информация за вашия шоурум или онлайн поръчки тук.</p>',
      seo: { focusKeyword: 'за нас', schemaType: 'AboutPage' }
    },
    {
      id: 'pg2', slug: 'dostavka-i-plashtane', title: 'Доставка и плащане', template: 'standard', published: true,
      excerpt: 'Условия за доставка и начини на плащане.',
      heroImage: '/images/page-delivery.svg',
      content: '<h2>Доставка</h2>\n<p>Доставяме до всеки адрес в България чрез куриер. Безплатна доставка за поръчки над 500 лв. Стандартен срок: 2–4 работни дни.</p>\n<h2>Плащане</h2>\n<p>Приемаме плащане с карта, банков превод или наложен платеж при доставка. Всички цени са с включен ДДС.</p>\n<h2>Връщане</h2>\n<p>Имате право да върнете продукт в рамките на 14 дни без да посочвате причина, при запазен търговски вид.</p>',
      seo: {}
    },
    {
      id: 'pg3', slug: 'kontakti', title: 'Контакти', template: 'contact', published: true,
      excerpt: 'Свържете се с нас.',
      heroImage: '/images/page-contact.svg',
      content: '<p>Имате въпрос или искате консултация за проект? Ще се радваме да помогнем.</p>\n<ul>\n<li><strong>Телефон:</strong> +359 2 000 0000</li>\n<li><strong>Имейл:</strong> info@example.com</li>\n<li><strong>Адрес:</strong> ул. „Примерна" 1, София</li>\n<li><strong>Работно време:</strong> Пон–Съб, 9:00–19:00</li>\n</ul>',
      seo: { schemaType: 'ContactPage' }
    },
    {
      id: 'pg4', slug: 'kak-da-izberem-smesitel', title: 'Как да изберем смесител за баня', template: 'standard', published: true,
      excerpt: 'Практичен гид за избор на смесител — от механизъм до покритие.',
      heroImage: '/images/page-blog.svg',
      categorySlug: 'blog',
      content: '<p>Смесителят е елементът, който докосвате всеки ден — затова си струва да изберете правилно. Ето на какво да обърнете внимание.</p>\n<h2>Керамичен картуш</h2>\n<p>Качественият керамичен механизъм означава плавно управление и липса на капене с години.</p>\n<h2>Покритие</h2>\n<p>Хромът е класика, която прощава отпечатъци. Черният мат и четкан никел изглеждат луксозно.</p>\n<h2>Височина и излив</h2>\n<p>Висок смесител пасва на мивки върху плот; нисък — на вградени мивки. Измерете преди да поръчате.</p>',
      seo: { focusKeyword: 'как да изберем смесител', schemaType: 'Article' }
    },
    {
      id: 'pg5', slug: 'obshti-uslovia', title: 'Общи условия', template: 'standard', published: true,
      excerpt: 'Общи условия за ползване на онлайн магазина.',
      heroImage: null,
      content: '<p>Настоящите общи условия уреждат отношенията между Home Studio и потребителите на онлайн магазина. С извършването на поръчка приемате тези условия.</p>\n<h2>Поръчки</h2>\n<p>Поръчка се счита за приета след потвърждение по имейл или телефон.</p>\n<h2>Цени</h2>\n<p>Всички цени са в лева с включен ДДС.</p>',
      seo: { robotsNoindex: true }
    }
  ],

  snippets: [
    {
      id: 'sn1', slug: 'promo-banner', name: 'Промо банер', kind: 'html', enabled: true,
      scope: 'all', targets: [], autoLoad: false,
      code: '<div style=\"background:#1c2522;color:#f5f1ea;padding:18px 22px;border-radius:12px;text-align:center;\">🚚 Безплатна доставка над 500 лв. · Обади се: +359 2 000 0000</div>'
    }
  ],
  redirects: [],
  orders: []
};
