import { Router } from 'express';
import { db } from '../db.js';
import { isAdminRequestOrigin, requireAdmin, signInWithUsername } from '../auth.js';

const router = Router();
const usernameFormat = /^[a-z0-9][a-z0-9._-]{2,31}$/;
const normalizeUsername = (value) => typeof value === 'string' ? value.trim().toLowerCase() : '';

router.post('/login/username', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (!isAdminRequestOrigin(req)) {
    return res.status(403).json({ error: 'This request did not come from the admin panel.' });
  }
  const username = normalizeUsername(req.body?.username);
  const password = req.body?.password;
  if (!usernameFormat.test(username) || typeof password !== 'string' || !password || password.length > 4096) {
    return res.status(401).json({ error: 'Incorrect username or password.' });
  }

  const account = await db.prepare('SELECT identity_id, email FROM admin_usernames WHERE username = ?').get(username);
  try {
    if (account) {
      const result = await signInWithUsername(account, password, res);
      if (result) return result;
    }
    return res.status(401).json({ error: 'Incorrect username or password.' });
  } catch {
    return res.status(503).json({ error: 'Sign-in is temporarily unavailable. Try again shortly.' });
  }
});

router.use(requireAdmin);

router.get('/me', async (req, res) => {
  const { id, email } = req.adminUser;
  const account = await db.prepare('SELECT username, email FROM admin_usernames WHERE identity_id = ?').get(id);
  if (account && account.email !== email) {
    await db.prepare('UPDATE admin_usernames SET email = ? WHERE identity_id = ?').run(email, id);
  }
  res.json({ user: { ...req.adminUser, username: account?.username ?? '' } });
});

router.put('/username', async (req, res) => {
  const username = normalizeUsername(req.body?.username);
  if (!usernameFormat.test(username)) {
    return res.status(400).json({ error: 'Use 3–32 letters, numbers, dots, underscores, or hyphens. Start with a letter or number.' });
  }
  const { id, email } = req.adminUser;
  try {
    await db.prepare(`
      INSERT INTO admin_usernames (identity_id, email, username) VALUES (?, ?, ?)
      ON CONFLICT (identity_id) DO UPDATE SET email = excluded.email, username = excluded.username
    `).run(id, email, username);
  } catch (error) {
    if ((error.cause?.code ?? error.code) === '23505') {
      return res.status(409).json({ error: 'That username is already taken.' });
    }
    throw error;
  }
  res.json({ username });
});

router.get('/dashboard', async (req, res) => {
  const stats = {
    totalProducts: (await db.prepare('SELECT COUNT(*)::int AS c FROM products').get()).c,
    smartphones: (await db.prepare("SELECT COUNT(*)::int AS c FROM products WHERE category = 'smartphone'").get()).c,
    keypadPhones: (await db.prepare("SELECT COUNT(*)::int AS c FROM products WHERE category = 'keypad'").get()).c,
    accessories: (await db.prepare("SELECT COUNT(*)::int AS c FROM products WHERE category = 'accessory'").get()).c,
    lowStockProducts: (await db.prepare("SELECT COUNT(*)::int AS c FROM products WHERE stock_status IN ('Low Stock', 'Out of Stock') OR stock_qty <= 3").get()).c,
    activeRepairs: (await db.prepare("SELECT COUNT(*)::int AS c FROM repair_bookings WHERE status IN ('Pending', 'Diagnosing', 'Repairing')").get()).c,
    readyRepairs: (await db.prepare("SELECT COUNT(*)::int AS c FROM repair_bookings WHERE status = 'Ready'").get()).c,
    totalRepairs: (await db.prepare('SELECT COUNT(*)::int AS c FROM repair_bookings').get()).c,
    pendingCsc: (await db.prepare("SELECT COUNT(*)::int AS c FROM csc_requests WHERE status IN ('Received', 'Processing')").get()).c,
    readyCsc: (await db.prepare("SELECT COUNT(*)::int AS c FROM csc_requests WHERE status = 'Ready for Pickup'").get()).c,
    totalCsc: (await db.prepare('SELECT COUNT(*)::int AS c FROM csc_requests').get()).c,
    newInquiries: (await db.prepare("SELECT COUNT(*)::int AS c FROM inquiries WHERE status = 'New'").get()).c,
    totalInquiries: (await db.prepare('SELECT COUNT(*)::int AS c FROM inquiries').get()).c,
    activeServices: (await db.prepare('SELECT COUNT(*)::int AS c FROM services WHERE is_active = 1').get()).c,
  };

  const recentRepairs = await db.prepare('SELECT * FROM repair_bookings ORDER BY id DESC LIMIT 5').all();
  const recentCsc = await db.prepare('SELECT * FROM csc_requests ORDER BY id DESC LIMIT 5').all();
  const recentInquiries = await db.prepare('SELECT * FROM inquiries ORDER BY id DESC LIMIT 5').all();

  res.json({ stats, recentRepairs, recentCsc, recentInquiries });
});

// --- PRODUCTS CRUD ---
router.get('/products', async (req, res) => {
  const items = await db.prepare('SELECT * FROM products ORDER BY id DESC').all();
  res.json({ items });
});

router.post('/products', async (req, res) => {
  const { name, brand, category, subcategory, price, mrp, stock_status, stock_qty, specs, badge, featured } = req.body || {};
  if (!name?.trim() || !brand?.trim() || !category?.trim() || !subcategory?.trim()) {
    return res.status(400).json({ error: 'Name, brand, category, and subcategory are required.' });
  }
  const numPrice = Number(price) || 0;
  const numMrp = Number(mrp) || numPrice;
  const numQty = Number.isFinite(Number(stock_qty)) ? Number(stock_qty) : 10;

  const item = await db
    .prepare(`
      INSERT INTO products (name, brand, category, subcategory, price, mrp, stock_status, stock_qty, specs, badge, featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING *
    `)
    .get(
      name.trim(),
      brand.trim(),
      category.trim(),
      subcategory.trim(),
      numPrice,
      numMrp,
      stock_status || 'In Stock',
      numQty,
      (specs || '').trim(),
      (badge || '').trim(),
      featured ? 1 : 0
    );
  res.status(201).json({ item });
});

router.put('/products/:id', async (req, res) => {
  const id = Number(req.params.id);
  const existing = await db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const b = req.body || {};
  await db.prepare(`
    UPDATE products
    SET name = ?, brand = ?, category = ?, subcategory = ?, price = ?, mrp = ?,
        stock_status = ?, stock_qty = ?, specs = ?, badge = ?, featured = ?
    WHERE id = ?
  `).run(
    (b.name ?? existing.name).trim(),
    (b.brand ?? existing.brand).trim(),
    (b.category ?? existing.category).trim(),
    (b.subcategory ?? existing.subcategory).trim(),
    b.price !== undefined ? Number(b.price) : existing.price,
    b.mrp !== undefined ? Number(b.mrp) : existing.mrp,
    b.stock_status ?? existing.stock_status,
    b.stock_qty !== undefined ? Number(b.stock_qty) : existing.stock_qty,
    (b.specs ?? existing.specs).trim(),
    (b.badge ?? existing.badge).trim(),
    b.featured !== undefined ? (b.featured ? 1 : 0) : existing.featured,
    id
  );
  const item = await db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.json({ item });
});

router.delete('/products/:id', async (req, res) => {
  const id = Number(req.params.id);
  await db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ ok: true });
});

// --- REPAIR BOOKINGS CRUD ---
router.get('/repairs', async (req, res) => {
  const items = await db.prepare('SELECT * FROM repair_bookings ORDER BY id DESC').all();
  res.json({ items });
});

router.post('/repairs', async (req, res) => {
  const { customer_name, phone, device_brand, device_model, issue_type, issue_description, estimated_cost, status, admin_notes } = req.body || {};
  if (!customer_name?.trim() || !phone?.trim() || !device_brand?.trim() || !device_model?.trim() || !issue_type?.trim()) {
    return res.status(400).json({ error: 'Missing required repair booking fields.' });
  }
  const cnt = (await db.prepare('SELECT COUNT(*)::int AS c FROM repair_bookings').get()).c;
  let num = 101 + cnt;
  let ticket_code = `SRM-R${num}`;
  while (await db.prepare('SELECT 1 FROM repair_bookings WHERE ticket_code = ?').get(ticket_code)) {
    num += 1;
    ticket_code = `SRM-R${num}`;
  }

  const item = await db
    .prepare(`
      INSERT INTO repair_bookings (ticket_code, customer_name, phone, device_brand, device_model, issue_type, issue_description, estimated_cost, status, admin_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING *
    `)
    .get(
      ticket_code,
      customer_name.trim(),
      phone.trim(),
      device_brand.trim(),
      device_model.trim(),
      issue_type.trim(),
      (issue_description || '').trim(),
      estimated_cost !== undefined && estimated_cost !== '' && estimated_cost !== null ? Number(estimated_cost) : null,
      status || 'Pending',
      (admin_notes || '').trim()
    );
  res.status(201).json({ item });
});

router.put('/repairs/:id', async (req, res) => {
  const id = Number(req.params.id);
  const existing = await db.prepare('SELECT * FROM repair_bookings WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Repair ticket not found.' });

  const b = req.body || {};
  await db.prepare(`
    UPDATE repair_bookings
    SET customer_name = ?, phone = ?, device_brand = ?, device_model = ?, issue_type = ?,
        issue_description = ?, estimated_cost = ?, status = ?, admin_notes = ?, updated_at = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')
    WHERE id = ?
  `).run(
    (b.customer_name ?? existing.customer_name).trim(),
    (b.phone ?? existing.phone).trim(),
    (b.device_brand ?? existing.device_brand).trim(),
    (b.device_model ?? existing.device_model).trim(),
    (b.issue_type ?? existing.issue_type).trim(),
    (b.issue_description ?? existing.issue_description).trim(),
    b.estimated_cost !== undefined
      ? (b.estimated_cost === '' || b.estimated_cost === null ? null : Number(b.estimated_cost))
      : existing.estimated_cost,
    b.status ?? existing.status,
    (b.admin_notes ?? existing.admin_notes).trim(),
    id
  );
  const item = await db.prepare('SELECT * FROM repair_bookings WHERE id = ?').get(id);
  res.json({ item });
});

router.delete('/repairs/:id', async (req, res) => {
  await db.prepare('DELETE FROM repair_bookings WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- CSC REQUESTS CRUD ---
router.get('/csc-requests', async (req, res) => {
  const items = await db.prepare('SELECT * FROM csc_requests ORDER BY id DESC').all();
  res.json({ items });
});

router.post('/csc-requests', async (req, res) => {
  const { customer_name, phone, service_category, service_name, documents_note, fee, status, admin_notes } = req.body || {};
  if (!customer_name?.trim() || !phone?.trim() || !service_name?.trim()) {
    return res.status(400).json({ error: 'Customer name, phone, and service name are required.' });
  }
  const cnt = (await db.prepare('SELECT COUNT(*)::int AS c FROM csc_requests').get()).c;
  let num = 201 + cnt;
  let reference_code = `SRM-C${num}`;
  while (await db.prepare('SELECT 1 FROM csc_requests WHERE reference_code = ?').get(reference_code)) {
    num += 1;
    reference_code = `SRM-C${num}`;
  }

  const item = await db
    .prepare(`
      INSERT INTO csc_requests (reference_code, customer_name, phone, service_category, service_name, documents_note, fee, status, admin_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING *
    `)
    .get(
      reference_code,
      customer_name.trim(),
      phone.trim(),
      (service_category || 'Grahak Seva Kendra').trim(),
      service_name.trim(),
      (documents_note || '').trim(),
      fee !== undefined && fee !== '' && fee !== null ? Number(fee) : null,
      status || 'Received',
      (admin_notes || '').trim()
    );
  res.status(201).json({ item });
});

router.put('/csc-requests/:id', async (req, res) => {
  const id = Number(req.params.id);
  const existing = await db.prepare('SELECT * FROM csc_requests WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'CSC request not found.' });

  const b = req.body || {};
  await db.prepare(`
    UPDATE csc_requests
    SET customer_name = ?, phone = ?, service_category = ?, service_name = ?, documents_note = ?,
        fee = ?, status = ?, admin_notes = ?, updated_at = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')
    WHERE id = ?
  `).run(
    (b.customer_name ?? existing.customer_name).trim(),
    (b.phone ?? existing.phone).trim(),
    (b.service_category ?? existing.service_category).trim(),
    (b.service_name ?? existing.service_name).trim(),
    (b.documents_note ?? existing.documents_note).trim(),
    b.fee !== undefined
      ? (b.fee === '' || b.fee === null ? null : Number(b.fee))
      : existing.fee,
    b.status ?? existing.status,
    (b.admin_notes ?? existing.admin_notes).trim(),
    id
  );
  const item = await db.prepare('SELECT * FROM csc_requests WHERE id = ?').get(id);
  res.json({ item });
});

router.delete('/csc-requests/:id', async (req, res) => {
  await db.prepare('DELETE FROM csc_requests WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- INQUIRIES CRUD ---
router.get('/inquiries', async (req, res) => {
  const items = await db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all();
  res.json({ items });
});

router.put('/inquiries/:id', async (req, res) => {
  const id = Number(req.params.id);
  const existing = await db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Inquiry not found.' });
  const b = req.body || {};
  await db.prepare('UPDATE inquiries SET status = ?, admin_notes = ? WHERE id = ?').run(
    b.status ?? existing.status,
    (b.admin_notes ?? existing.admin_notes).trim(),
    id
  );
  const item = await db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
  res.json({ item });
});

router.delete('/inquiries/:id', async (req, res) => {
  await db.prepare('DELETE FROM inquiries WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- SERVICES CRUD ---
router.get('/services', async (req, res) => {
  const items = await db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all();
  res.json({ items });
});

router.post('/services', async (req, res) => {
  const { pillar, category, title, description, price_label, turnaround, is_active, sort_order } = req.body || {};
  if (!pillar?.trim() || !category?.trim() || !title?.trim()) {
    return res.status(400).json({ error: 'Pillar, category, and title are required.' });
  }
  const item = await db
    .prepare(`
      INSERT INTO services (pillar, category, title, description, price_label, turnaround, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING *
    `)
    .get(
      pillar.trim(),
      category.trim(),
      title.trim(),
      (description || '').trim(),
      (price_label || 'Contact Shop').trim(),
      (turnaround || 'Same Day').trim(),
      is_active === false ? 0 : 1,
      Number(sort_order) || 50
    );
  res.status(201).json({ item });
});

router.put('/services/:id', async (req, res) => {
  const id = Number(req.params.id);
  const existing = await db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Service not found.' });

  const b = req.body || {};
  await db.prepare(`
    UPDATE services
    SET pillar = ?, category = ?, title = ?, description = ?, price_label = ?, turnaround = ?, is_active = ?, sort_order = ?
    WHERE id = ?
  `).run(
    (b.pillar ?? existing.pillar).trim(),
    (b.category ?? existing.category).trim(),
    (b.title ?? existing.title).trim(),
    (b.description ?? existing.description).trim(),
    (b.price_label ?? existing.price_label).trim(),
    (b.turnaround ?? existing.turnaround).trim(),
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : existing.is_active,
    b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
    id
  );
  const item = await db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  res.json({ item });
});

router.delete('/services/:id', async (req, res) => {
  await db.prepare('DELETE FROM services WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- STORE SETTINGS ---
router.get('/settings', async (req, res) => {
  const rows = await db.prepare('SELECT key, value FROM store_settings').all();
  res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
});

router.put('/settings', async (req, res) => {
  const updates = req.body || {};
  const stmt = db.prepare(
    'INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  for (const [key, value] of Object.entries(updates)) {
    if (typeof value === 'string') {
      await stmt.run(key, value);
    }
  }
  const rows = await db.prepare('SELECT key, value FROM store_settings').all();
  res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
});

export default router;
