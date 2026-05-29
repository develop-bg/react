// Transactional email via Brevo. OFF automatically when no API key is set.
// Key comes from env BREVO_API_KEY (preferred) or Admin → Имейли. Never throws into the order flow.
import { getObject } from './db.js';

function cfg() { return getObject('email') || {}; }
function apiKey() { return process.env.BREVO_API_KEY || cfg().apiKey || ''; }

export function emailEnabled() { return !!apiKey(); }

export async function sendEmail({ to, toName, subject, html }) {
  const key = apiKey();
  const c = cfg();
  if (!key || !to) return { sent: false, reason: 'disabled' };
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: c.fromName || 'AQVA Bagno', email: c.fromEmail || 'no-reply@aqvabagno.bg' },
        to: [{ email: to, name: toName || '' }],
        subject, htmlContent: html
      })
    });
    if (!r.ok) { const t = await r.text(); console.error('  Email error:', r.status, t.slice(0, 200)); return { sent: false }; }
    return { sent: true };
  } catch (e) { console.error('  Email send failed:', e.message); return { sent: false }; }
}

// Fill {placeholders} in a template
export function fillTemplate(tpl, vars) {
  return String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : ''));
}

const STATUS_BG = { new: 'Нова', processing: 'Обработва се', shipped: 'Изпратена', completed: 'Изпълнена', cancelled: 'Отказана' };

function itemsHtml(order) {
  const rows = (order.items || []).map((i) => `<tr><td style="padding:6px 0">${i.name} × ${i.qty}</td><td style="padding:6px 0;text-align:right">${i.price * i.qty}</td></tr>`).join('');
  return `<table style="width:100%;border-collapse:collapse">${rows}<tr><td style="padding:8px 0;border-top:1px solid #ddd"><strong>Общо</strong></td><td style="padding:8px 0;border-top:1px solid #ddd;text-align:right"><strong>${order.total}</strong></td></tr></table>`;
}

export function orderVars(order) {
  return {
    number: order.number, name: order.customer?.name || '', email: order.email || order.customer?.email || '',
    phone: order.customer?.phone || '', total: order.total, status: STATUS_BG[order.status] || order.status,
    payment: order.customer?.payment || '', items: itemsHtml(order),
    address: [order.customer?.city, order.customer?.address].filter(Boolean).join(', ')
  };
}

// Fire order-related emails (confirmation to customer, notification to owner). Best-effort.
export async function emailOrderCreated(order) {
  const c = cfg();
  const t = c.templates || {};
  const vars = orderVars(order);
  const tasks = [];
  if (vars.email) tasks.push(sendEmail({ to: vars.email, toName: vars.name, subject: fillTemplate(t.confirmSubject || 'Поръчка {number} е приета', vars), html: fillTemplate(t.confirmBody || defaultConfirm, vars) }));
  const owner = c.ownerEmail;
  if (owner) tasks.push(sendEmail({ to: owner, subject: fillTemplate(t.ownerSubject || 'Нова поръчка {number}', vars), html: fillTemplate(t.ownerBody || defaultOwner, vars) }));
  await Promise.allSettled(tasks);
}

export async function emailStatusChanged(order) {
  const c = cfg(); const t = c.templates || {}; const vars = orderVars(order);
  if (!vars.email) return;
  await sendEmail({ to: vars.email, toName: vars.name, subject: fillTemplate(t.statusSubject || 'Поръчка {number}: {status}', vars), html: fillTemplate(t.statusBody || defaultStatus, vars) });
}

const defaultConfirm = '<h2>Благодарим за поръчката, {name}!</h2><p>Получихме поръчка <strong>{number}</strong>.</p>{items}<p>Метод на плащане: {payment}</p><p>Доставка до: {address}</p><p>Ще се свържем с вас за потвърждение.</p>';
const defaultOwner = '<h2>Нова поръчка {number}</h2><p>Клиент: {name} ({email}, {phone})</p><p>Адрес: {address}</p>{items}<p>Плащане: {payment}</p>';
const defaultStatus = '<h2>Поръчка {number}</h2><p>Здравейте, {name}. Статусът на поръчката ви е променен на: <strong>{status}</strong>.</p>{items}';

export const DEFAULT_TEMPLATES = {
  confirmSubject: 'Поръчка {number} е приета', confirmBody: defaultConfirm,
  ownerSubject: 'Нова поръчка {number}', ownerBody: defaultOwner,
  statusSubject: 'Поръчка {number}: {status}', statusBody: defaultStatus
};
