// Thin fetch wrapper around the Express API.
const BASE = '/api';

function authHeaders() {
  const token = localStorage.getItem('aqva_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(auth ? authHeaders() : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Възникна грешка.');
  return data;
}

export const api = {
  // public content
  settings: () => request('/settings'),
  seo: () => request('/seo'),
  store: () => request('/store'),
  security: () => request('/security'),
  meta: (path) => request('/meta?path=' + encodeURIComponent(path)),
  products: (params = '') => request('/products' + params),
  product: (slug) => request('/products/' + slug),
  categories: (params = '') => request('/categories' + params),
  category: (slug) => request('/categories/' + slug),
  pages: (params = '') => request('/pages' + params),
  page: (slug) => request('/pages/' + slug),
  orderStatuses: () => request('/orders/meta/statuses'),
  createOrder: (order) => request('/orders', { method: 'POST', body: order }),

  // auth / accounts
  login: (email, password, captchaToken) => request('/auth/login', { method: 'POST', body: { email, password, captchaToken } }),
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  me: () => request('/auth/me', { auth: true }),
  updateProfile: (payload) => request('/auth/me', { method: 'PUT', body: payload, auth: true }),
  myOrders: () => request('/orders', { auth: true }),
  myOrder: (id) => request('/orders/' + id, { auth: true }),

  // admin: catalog
  saveProduct: (p) => p.id ? request('/products/' + p.id, { method: 'PUT', body: p, auth: true }) : request('/products', { method: 'POST', body: p, auth: true }),
  deleteProduct: (id) => request('/products/' + id, { method: 'DELETE', auth: true }),
  savePage: (p) => p.id ? request('/pages/' + p.id, { method: 'PUT', body: p, auth: true }) : request('/pages', { method: 'POST', body: p, auth: true }),
  deletePage: (id) => request('/pages/' + id, { method: 'DELETE', auth: true }),
  saveCategory: (c) => c.id ? request('/categories/' + c.id, { method: 'PUT', body: c, auth: true }) : request('/categories', { method: 'POST', body: c, auth: true }),
  deleteCategory: (id) => request('/categories/' + id, { method: 'DELETE', auth: true }),
  orders: () => request('/orders', { auth: true }),
  updateOrder: (id, status) => request('/orders/' + id, { method: 'PUT', body: { status }, auth: true }),

  // admin: users
  users: () => request('/users', { auth: true }),
  saveUser: (u) => u.id ? request('/users/' + u.id, { method: 'PUT', body: u, auth: true }) : request('/users', { method: 'POST', body: u, auth: true }),
  deleteUser: (id) => request('/users/' + id, { method: 'DELETE', auth: true }),

  // admin: settings
  saveSeo: (s) => request('/seo', { method: 'PUT', body: s, auth: true }),
  saveStore: (s) => request('/store', { method: 'PUT', body: s, auth: true }),
  storeFull: () => request('/store/full', { auth: true }),
  saveSettings: (s) => request('/settings', { method: 'PUT', body: s, auth: true }),
  securityFull: () => request('/security/full', { auth: true }),
  saveSecurity: (s) => request('/security', { method: 'PUT', body: s, auth: true }),
  emailSettings: () => request('/email', { auth: true }),
  saveEmail: (s) => request('/email', { method: 'PUT', body: s, auth: true }),

  // admin: redirects
  redirects: () => request('/redirects', { auth: true }),
  saveRedirect: (r) => r.id ? request('/redirects/' + r.id, { method: 'PUT', body: r, auth: true }) : request('/redirects', { method: 'POST', body: r, auth: true }),
  deleteRedirect: (id) => request('/redirects/' + id, { method: 'DELETE', auth: true }),

  // snippets / shortcodes
  snippets: () => request('/snippets'),
  snippetsAll: () => request('/snippets/all', { auth: true }),
  saveSnippet: (s) => s.id ? request('/snippets/' + s.id, { method: 'PUT', body: s, auth: true }) : request('/snippets', { method: 'POST', body: s, auth: true }),
  deleteSnippet: (id) => request('/snippets/' + id, { method: 'DELETE', auth: true }),

  // media library
  media: () => request('/media', { auth: true }),
  deleteMedia: (name) => request('/media/' + encodeURIComponent(name), { method: 'DELETE', auth: true })
};

// ---------- Currency (configurable from Store settings) ----------
let CUR = { currency: 'BGN', symbol: 'лв.', position: 'after' };
export function setCurrency(store) {
  if (!store) return;
  CUR = { currency: store.currency || 'BGN', symbol: store.currencySymbol || 'лв.', position: store.currencyPosition || 'after' };
}
export const money = (n) => {
  const num = new Intl.NumberFormat('bg-BG', { maximumFractionDigits: 2 }).format(Number(n) || 0);
  return CUR.position === 'before' ? `${CUR.symbol}${num}` : `${num} ${CUR.symbol}`;
};
