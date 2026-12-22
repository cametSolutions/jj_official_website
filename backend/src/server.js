import express from 'express';
import cors from 'cors';
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { categories, products } from '../../frontend/src/data/catalogue.js';
import { clients } from '../../frontend/src/data/clients.js';

import { catalogues } from '../../frontend/src/data/library.js';

const envFile = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);
const local = process.env.NODE_ENV === 'development';
const app = express();
const origin = process.env.FRONTEND_ORIGIN;
const secure = process.env.NODE_ENV === 'production';
const db = new DatabaseSync(process.env.JJ_DATABASE || fileURLToPath(new URL('../data/store.sqlite', import.meta.url)));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS records (kind TEXT, id TEXT, body TEXT NOT NULL, PRIMARY KEY(kind,id));
  CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, user_id TEXT, body TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS order_retries (key TEXT PRIMARY KEY, digest TEXT NOT NULL, order_id TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS outbox (id TEXT PRIMARY KEY, email TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL);
`);
const put = db.prepare('INSERT INTO records VALUES (?,?,?) ON CONFLICT(kind,id) DO UPDATE SET body=excluded.body');
const seed = db.prepare('INSERT OR IGNORE INTO records VALUES (?,?,?)');
const records = kind => db.prepare('SELECT body FROM records WHERE kind=? ORDER BY rowid').all(kind).map(row => JSON.parse(row.body));
const transaction = work => {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
};
transaction(() => {
  for (const item of categories) seed.run('categories', item.slug, JSON.stringify(item));
  for (const item of products) seed.run('products', item.id, JSON.stringify(item));
  // Refresh imported records once. Later admin changes and local-only records are preserved.
  const updateKey = 'official-jj-shop-v1';
  if (!db.prepare("SELECT 1 FROM records WHERE kind='_updates' AND id=?").get(updateKey)) {
    const existing = new Map(records('products').map(item => [item.id, item]));
    for (const item of products) {
      const { id, name, code, price, detail, specifications, sourceUrl, sourceCategories, weight, dimensions } = item;
      if (!sourceCategories) {
        if (id === 'OR11122' || id === 'OR4590') put.run('products', id, JSON.stringify({ ...existing.get(id), detail }));
        continue;
      }
      put.run('products', id, JSON.stringify({
        ...existing.get(id), id, name, code, price, detail, specifications, sourceUrl, sourceCategories, weight, dimensions,
      }));
    }
    seed.run('_updates', updateKey, '{}');
  }
  for (const item of catalogues) seed.run('catalogues', item.id, JSON.stringify(item));
  for (const item of clients) seed.run('logos', item.id, JSON.stringify(item));
  const legacy = new URL('../data/orders.json', import.meta.url);
  if (existsSync(legacy)) {
    const insert = db.prepare('INSERT OR IGNORE INTO orders VALUES (?,?,NULL,?)');
    for (const item of JSON.parse(readFileSync(legacy, 'utf8'))) insert.run(item.id || item.orderNumber, item.orderNumber.toUpperCase(), JSON.stringify(item));
  }
});

const derive = promisify(scrypt);
const sha = value => createHash('sha256').update(value).digest('hex');
const clean = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
const validEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
async function passwordHash(password, salt = randomBytes(16).toString('hex')) {
  const key = await derive(password, salt, 64);
  return salt + ':' + key.toString('hex');
}
const adminEmail = clean(process.env.JJ_ADMIN_EMAIL, 254).toLowerCase();
const adminUsername = clean(process.env.JJ_ADMIN_USERNAME, 80).toLowerCase();
const adminPassword = process.env.JJ_ADMIN_PASSWORD;
if (adminPassword && (!validEmail(adminEmail) || adminPassword.length < (local ? 10 : 16))) throw new Error('Admin bootstrap requires a valid email and a password of at least 16 characters (10 in development).');
if (adminPassword && !db.prepare("SELECT 1 FROM users WHERE role='admin'").get()) {
  db.prepare('INSERT INTO users VALUES (?,?,?,?,?)').run(randomUUID(), adminEmail, 'JJ Administrator', await passwordHash(adminPassword), 'admin');
}

app.disable('x-powered-by');
app.use('/api', cors({ origin: origin || false, credentials: true }));
app.use('/api', express.json({ limit: '64kb' }));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const source = req.get('Origin');
  const sameOrigin = source === 'https://' + req.get('Host') || (!secure && source === 'http://' + req.get('Host'));
  if (req.method !== 'GET' && req.method !== 'HEAD' && source && source !== origin && !sameOrigin) {
    return res.status(403).json({ error: 'Request origin is unavailable.' });
  }
  const cookie = /(?:^|;\s*)jj_session=([a-f0-9]{64})(?:;|$)/.exec(req.get('Cookie') || '');
  if (cookie) {
    req.session = sha(cookie[1]);
    req.user = db.prepare('SELECT id,email,name,role FROM users JOIN sessions ON users.id=sessions.user_id WHERE token=? AND expires>?').get(req.session, Date.now());
  }
  next();
});

function throttle(limit) {
  const requests = new Map();
  const window = 15 * 60_000;
  let cleanupAt = 0;
  return (req, res, next) => {
    const now = Date.now();
    if (now > cleanupAt) {
      for (const [ip, bucket] of requests) if (bucket.until <= now) requests.delete(ip);
      cleanupAt = now + window;
    }
    const bucket = requests.get(req.ip);
    const current = bucket?.until > now ? bucket : { count: 0, until: now + window };
    current.count++;
    requests.set(req.ip, current);
    if (current.count > limit) return res.status(429).json({ error: 'Too many attempts. Try again in a few minutes.' });
    next();
  };
}
const authLimit = throttle(20);
const cookieOptions = { httpOnly: true, secure, sameSite: 'lax', path: '/api' };
function signIn(req, res, user, status = 200) {
  const token = randomBytes(32).toString('hex');
  const lifetime = 7 * 24 * 60 * 60_000;
  transaction(() => {
    db.prepare('DELETE FROM sessions WHERE expires<=? OR token=?').run(Date.now(), req.session || '');
    db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(sha(token), user.id, Date.now() + lifetime);
  });
  res.cookie('jj_session', token, { ...cookieOptions, maxAge: lifetime });
  res.status(status).json({ name: user.name, email: user.email, role: user.role });
}
const handle = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
app.post('/api/register', authLimit, handle(async (req, res) => {
  const { name, email, password } = req.body || {};
  const user = { id: randomUUID(), name: clean(name, 120), email: clean(email, 254).toLowerCase(), role: 'customer' };
  if (user.name.length < 2 || !validEmail(user.email) || typeof password !== 'string' || password.length < 12 || password.length > 128) {
    return res.status(400).json({ error: 'Enter your name, a valid email, and a password of 12–128 characters.' });
  }
  const result = db.prepare('INSERT OR IGNORE INTO users VALUES (?,?,?,?,?)').run(user.id, user.email, user.name, await passwordHash(password), user.role);
  if (!result.changes) return res.status(409).json({ error: 'That email is already registered. Sign in to continue.' });
  signIn(req, res, user, 201);
}));
app.post('/api/login', authLimit, handle(async (req, res) => {
  const { email, password } = req.body || {};
  const login = clean(req.body?.username ?? email, 254).toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email=?').get(login && login === adminUsername ? adminEmail : login);
  const expected = user?.password || '0'.repeat(32) + ':' + '0'.repeat(128);
  const candidate = typeof password === 'string' && password.length <= 128 ? password : '';
  const actual = await passwordHash(candidate, expected.split(':')[0]);
  if (!user || (req.body?.username !== undefined && user.role !== 'admin') || !timingSafeEqual(Buffer.from(actual), Buffer.from(expected))) return res.status(401).json({ error: 'Login or password is incorrect.' });
  signIn(req, res, user);
}));
app.post('/api/logout', (req, res) => {
  if (req.session) db.prepare('DELETE FROM sessions WHERE token=?').run(req.session);
  res.clearCookie('jj_session', cookieOptions).json({ ok: true });
});
app.get('/api/account', (req, res) => {
  if (!req.user) return res.json(null);
  const { name, email, role, id } = req.user;
  const orders = db.prepare('SELECT body FROM orders WHERE user_id=? ORDER BY rowid DESC').all(id).map(row => JSON.parse(row.body));
  res.json({ name, email, role, orders });
});
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/categories', (_req, res) => res.json(records('categories').map(item => item.name)));
app.get('/api/products', (req, res) => res.json(records('products').filter(item => !item.archived && (!req.query.category || item.category === req.query.category))));
app.get('/api/storefront', (_req, res) => {
  res.json(Object.fromEntries(['products','categories','catalogues','logos','banners','testimonials'].map(kind => [kind, records(kind).filter(item => !item.archived)])));
});

const statuses = { received: 'Request received', processing: 'Order being prepared', dispatched: 'Order dispatched', delivered: 'Order delivered' };
app.get('/api/orders/:orderNumber/tracking', throttle(100), (req, res) => {
  const number = req.params.orderNumber.trim().toUpperCase();
  const row = db.prepare('SELECT body FROM orders WHERE number=?').get(number);
  if (!row) return res.status(404).json({ error: 'Order number not found. Check the number and try again.' });
  const order = JSON.parse(row.body);
  res.json({
    orderNumber: order.orderNumber,
    statusLabel: statuses[order.status] || 'Order update',
    updates: order.trackingUpdates || [],
    items: (order.items || []).map(({ name, code, quantity, variation }) => ({ name, code, quantity, variation })),
  });
});
const enqueue = db.prepare('INSERT INTO outbox VALUES (?,?,?,?)');
function notify(email, subject, message) {
  if (validEmail(email)) enqueue.run(randomUUID(), email, subject, message);
}

app.post('/api/orders', throttle(30), (req, res) => {
  const { customer, items = [], type } = req.body || {};
  const name = clean(customer?.name, 120);
  const email = req.user?.email || clean(customer?.email, 254).toLowerCase();
  const message = clean(customer?.message, 2000);
  const requestKey = req.get('Idempotency-Key');
  if (requestKey && !/^[a-f0-9-]{36}$/i.test(requestKey)) return res.status(400).json({ error: 'Invalid request reference.' });
  if (name.length < 2 || !validEmail(email)) return res.status(400).json({ error: 'A valid name and email are required.' });
  if (!Array.isArray(items) || items.length > 100) return res.status(400).json({ error: 'Please check the selected instruments.' });
  const retryKey = requestKey && sha((req.user?.id || email) + ':' + requestKey);
  const digest = retryKey && sha(JSON.stringify(req.body));
  const existing = retryKey && db.prepare('SELECT digest,body FROM order_retries JOIN orders ON orders.id=order_id WHERE key=?').get(retryKey);
  if (existing) {
    if (existing.digest !== digest) return res.status(409).json({ error: 'The request details changed. Review your selection and try again.' });
    const { id, orderNumber, status } = JSON.parse(existing.body);
    return res.status(200).json({ id, orderNumber, status });
  }
  const available = new Map(records('products').filter(item => !item.archived).map(item => [item.id, item]));
  const safeItems = items.map(item => {
    const product = available.get(item?.id);
    const quantity = Number(item?.quantity);
    const variation = clean(item?.variation, 120);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 999 || (product.variations?.length && !product.variations.includes(variation))) return null;
    return { id: product.id, name: product.name, code: product.code, category: product.category, quantity, variation };
  });
  if (safeItems.includes(null)) return res.status(400).json({ error: 'Check the instruments, quantities and sizes in your selection.' });
  const createdAt = new Date().toISOString();
  const orderNumber = 'JJ-' + createdAt.slice(0, 10).replaceAll('-', '') + '-' + randomBytes(10).toString('hex').toUpperCase();
  const kind = items.length ? (type === 'quote' || type === 'bulk' ? type : 'order') : 'enquiry';
  const order = {
    id: randomUUID(), orderNumber, createdAt, type: kind, status: 'received',
    customer: { name, email, message, phone: clean(customer?.phone, 40), organisation: clean(customer?.organisation, 160), address: clean(customer?.address, 500) },
    items: safeItems,
    trackingUpdates: [{ label: statuses.received, message: 'The JJ team will contact you to confirm details.', at: createdAt }],
  };
  transaction(() => {
    db.prepare('INSERT INTO orders VALUES (?,?,?,?)').run(order.id, orderNumber, req.user?.id || null, JSON.stringify(order));
    if (retryKey) db.prepare('INSERT INTO order_retries VALUES (?,?,?)').run(retryKey, digest, order.id);
    notify(email, 'JJ International request ' + orderNumber, 'We received your request. Your reference is ' + orderNumber + '.');
    notify(clean(process.env.JJ_ORDER_EMAIL, 254), 'New JJ request ' + orderNumber, 'A new request is available in the dashboard.');
  });
  res.status(201).json({ id: order.id, orderNumber, status: order.status });
});

app.use('/api/admin', (req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Administrator sign-in required.' });
  next();
});
app.get('/api/admin', (_req, res) => {
  const collections = Object.fromEntries(['products','categories','catalogues','logos','banners','testimonials'].map(kind => [kind, records(kind)]));
  res.json({
    ...collections,
    customers: db.prepare("SELECT id,name,email FROM users WHERE role='customer' ORDER BY name").all(),
    orders: db.prepare('SELECT body FROM orders ORDER BY rowid DESC').all().map(row => JSON.parse(row.body)),
  });
});
const imageUrl = value => /^(?:\/(?!\/)[a-zA-Z0-9/_\.%-]+|https:\/\/[^\s]+)$/.test(value) ? value : '';
const textList = (value, limit = 120) => Array.isArray(value) ? value.map(item => clean(item, limit)).filter(Boolean).slice(0, 30) : [];
app.put('/api/admin/records/:kind/:id', (req, res) => {
  const { kind, id } = req.params;
  const input = req.body || {};
  if (!/^[a-z0-9-]{1,80}$/i.test(id)) return res.status(400).json({ error: 'Use letters, numbers or hyphens for the identifier.' });
  const name = clean(input.name, 160);
  const image = imageUrl(clean(input.image, 1000));
  const detail = clean(input.detail, 4000);
  const archived = input.archived === true;
  let record = { id, name, image, detail, archived };
  if (!name) return res.status(400).json({ error: 'Name is required.' });
  if (kind === 'products') {
    const previous = records(kind).find(item => item.id === id);
    const code = clean(input.code, 100);
    const category = clean(input.category, 160);
    const inventory = input.inventory === null || input.inventory === undefined ? null : Number(input.inventory);
    const price = input.price === null || input.price === undefined ? null : Number(input.price);
    if (!code || !image || !records('categories').some(item => item.name === category) || (inventory !== null && (!Number.isInteger(inventory) || inventory < 0)) || (price !== null && (!Number.isFinite(price) || price < 0))) return res.status(400).json({ error: 'Enter a code, image URL, valid category, and valid inventory and price.' });
    if (records('products').some(item => item.id !== id && item.code.toLowerCase() === code.toLowerCase())) return res.status(409).json({ error: 'This product code is already in use.' });
    record = { ...previous, ...record, code, category, inventory, price, variations: textList(input.variations), images: textList(input.images, 1000).map(imageUrl).filter(Boolean), tag: clean(input.tag, 40) };
  } else if (kind === 'categories') {
    const previous = records(kind).find(item => item.slug === id);
    if (records(kind).some(item => item.slug !== id && item.name === name)) return res.status(409).json({ error: 'This category name is already in use.' });
    record = { ...record, slug: id, catalog: imageUrl(clean(input.catalog, 1000)) };
    transaction(() => {
      if (previous && previous.name !== name) {
        for (const item of records('products').filter(item => item.category === previous.name)) put.run('products', item.id, JSON.stringify({ ...item, category: name }));
      }
      put.run(kind, id, JSON.stringify(record));
    });
    return res.json(record);
  } else if (kind === 'catalogues') {
    record.catalog = imageUrl(clean(input.catalog, 1000));
    if (!image || !record.catalog) return res.status(400).json({ error: 'Provide a cover image and a PDF link.' });
  } else if (kind === 'logos' && !image) {
    return res.status(400).json({ error: 'Provide a logo image.' });
  } else if (!['logos','banners','testimonials'].includes(kind)) {
    return res.status(404).json({ error: 'Unknown collection.' });
  }
  put.run(kind, id, JSON.stringify(record));
  res.json(record);
});
app.patch('/api/admin/orders/:id', (req, res) => {
  const row = db.prepare('SELECT body FROM orders WHERE id=?').get(req.params.id);
  const status = req.body?.status;
  if (!row) return res.status(404).json({ error: 'Request not found.' });
  if (!Object.hasOwn(statuses, status)) return res.status(400).json({ error: 'Choose a valid order status.' });
  const order = JSON.parse(row.body);
  const message = clean(req.body?.message, 1000);
  if (order.status === status && !message) return res.json(order);
  order.status = status;
  order.trackingUpdates = [...(order.trackingUpdates || []), { label: statuses[status], message, at: new Date().toISOString() }];
  transaction(() => {
    db.prepare('UPDATE orders SET body=? WHERE id=?').run(JSON.stringify(order), req.params.id);
    notify(order.customer.email, 'JJ update ' + order.orderNumber, statuses[status] + '\n' + message);
  });
  res.json(order);
});

let sending = false;
async function sendQueuedMail() {
  if (sending) return;
  sending = true;
  try {
    for (const mail of db.prepare('SELECT * FROM outbox ORDER BY rowid LIMIT 20').all()) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': mail.id },
        body: JSON.stringify({ from: process.env.JJ_MAIL_FROM, to: [mail.email], subject: mail.subject, text: mail.message }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error('Email delivery returned HTTP ' + response.status);
      db.prepare('DELETE FROM outbox WHERE id=?').run(mail.id);
    }
  } catch (error) {
    console.error(error.message);
  } finally {
    sending = false;
  }
}
if (process.env.RESEND_API_KEY && process.env.JJ_MAIL_FROM) setInterval(sendQueuedMail, 15_000).unref();

app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
const dist = fileURLToPath(new URL('../../frontend/dist', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile('index.html', { root: dist }));
}
app.use((error, _req, res, _next) => {
  if (error.status === 400 || error.status === 413) return res.status(error.status).json({ error: 'The request could not be read.' });
  console.error(error);
  res.status(500).json({ error: 'The service is temporarily unavailable.' });
});
app.listen(Number(process.env.PORT || 4000), local ? '127.0.0.1' : undefined, () => console.log('JJ Instruments API ready'));



