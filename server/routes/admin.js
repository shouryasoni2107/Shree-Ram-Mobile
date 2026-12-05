import { Router } from 'express';
import { db } from '../db.js';
import {
  createAuthToken,
  hashPassword,
  requireAdmin,
  verifyPassword,
} from '../auth.js';

const router = Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  const user = db
    .prepare('SELECT * FROM admin_users WHERE username = ?')
    .get(String(username).trim());

  if (!user || !verifyPassword(String(password), user.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const token = createAuthToken(user);
  res.cookie('srm_admin_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7,
    path: '/',
  });

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      display_name: user.display_name,
    },
  });
});

router.post('/logout', (req, res) => {
  res.clearCookie('srm_admin_token', { path: '/' });
  res.json({ ok: true });
});

// All routes below require admin authentication
router.use(requireAdmin);

router.get('/me', (req, res) => {
  res.json({ user: req.adminUser });
});

router.post('/change-password', (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.adminUser.id);
  if (!user || !verifyPassword(String(currentPassword), user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(
    hashPassword(String(newPassword)),
    user.id
  );
  const token = createAuthToken(user);
  res.cookie('srm_admin_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7,
    path: '/',
  });
  res.json({
    message: 'Admin password updated successfully.',
    token,
    user: {
      id: user.id,
      username: user.username,
      display_name: user.display_name,
    },
  });
});

router.get('/dashboard', (req, res) => {
  const stats = {
    totalProducts: db.prepare('SELECT COUNT(*) AS c FROM products').get().c,
    smartphones: db.prepare("SELECT COUNT(*) AS c FROM products WHERE category = 'smartphone'").get().c,
    keypadPhones: db.prepare("SELECT COUNT(*) AS c FROM products WHERE category = 'keypad'").get().c,
    accessories: db.prepare("SELECT COUNT(*) AS c FROM products WHERE category = 'accessory'").get().c,
    lowStockProducts: db.prepare("SELECT COUNT(*) AS c FROM products WHERE stock_status IN ('Low Stock', 'Out of Stock') OR stock_qty <= 3").get().c,
    activeRepairs: db.prepare("SELECT COUNT(*) AS c FROM repair_bookings WHERE status IN ('Pending', 'Diagnosing', 'Repairing')").get().c,
    readyRepairs: db.prepare("SELECT COUNT(*) AS c FROM repair_bookings WHERE status = 'Ready'").get().c,
    totalRepairs: db.prepare('SELECT COUNT(*) AS c FROM repair_bookings').get().c,
    pendingCsc: db.prepare("SELECT COUNT(*) AS c FROM csc_requests WHERE status IN ('Received', 'Processing')").get().c,
    readyCsc: db.prepare("SELECT COUNT(*) AS c FROM csc_requests WHERE status = 'Ready for Pickup'").get().c,
    totalCsc: db.prepare('SELECT COUNT(*) AS c FROM csc_requests').get().c,
    newInquiries: db.prepare("SELECT COUNT(*) AS c FROM inquiries WHERE status = 'New'").get().c,
    totalInquiries: db.prepare('SELECT COUNT(*) AS c FROM inquiries').get().c,
    activeServices: db.prepare('SELECT COUNT(*) AS c FROM services WHERE is_active = 1').get().c,
  };

  const recentRepairs = db.prepare('SELECT * FROM repair_bookings ORDER BY id DESC LIMIT 5').all();
  const recentCsc = db.prepare('SELECT * FROM csc_requests ORDER BY id DESC LIMIT 5').all();
  const recentInquiries = db.prepare('SELECT * FROM inquiries ORDER BY id DESC LIMIT 5').all();

  res.json({ stats, recentRepairs, recentCsc, recentInquiries });
});

// --- PRODUCTS CRUD ---
router.get('/products', (req, res) => {
  const items = db.prepare('SELECT * FROM products ORDER BY id DESC').all();
  res.json({ items });
});

router.post('/products', (req, res) => {
  const { name, brand, category, subcategory, price, mrp, stock_status, stock_qty, specs, badge, featured } = req.body || {};
  if (!name?.trim() || !brand?.trim() || !category?.trim() || !subcategory?.trim()) {
    return res.status(400).json({ error: 'Name, brand, category, and subcategory are required.' });
  }
  const numPrice = Number(price) || 0;
  const numMrp = Number(mrp) || numPrice;
  const numQty = Number.isFinite(Number(stock_qty)) ? Number(stock_qty) : 10;

  const result = db
    .prepare(`
      INSERT INTO products (name, brand, category, subcategory, price, mrp, stock_status, stock_qty, specs, badge, featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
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
  const item = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ item });
});

router.put('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const b = req.body || {};
  db.prepare(`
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
  const item = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.json({ item });
});

router.delete('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ ok: true });
});

// --- REPAIR BOOKINGS CRUD ---
router.get('/repairs', (req, res) => {
  const items = db.prepare('SELECT * FROM repair_bookings ORDER BY id DESC').all();
  res.json({ items });
});

router.post('/repairs', (req, res) => {
  const { customer_name, phone, device_brand, device_model, issue_type, issue_description, estimated_cost, status, admin_notes } = req.body || {};
  if (!customer_name?.trim() || !phone?.trim() || !device_brand?.trim() || !device_model?.trim() || !issue_type?.trim()) {
    return res.status(400).json({ error: 'Missing required repair booking fields.' });
  }
  const cnt = db.prepare('SELECT COUNT(*) AS c FROM repair_bookings').get().c;
  let num = 101 + cnt;
  let ticket_code = `SRM-R${num}`;
  while (db.prepare('SELECT 1 FROM repair_bookings WHERE ticket_code = ?').get(ticket_code)) {
    num += 1;
    ticket_code = `SRM-R${num}`;
  }

  const result = db
    .prepare(`
      INSERT INTO repair_bookings (ticket_code, customer_name, phone, device_brand, device_model, issue_type, issue_description, estimated_cost, status, admin_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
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
  const item = db.prepare('SELECT * FROM repair_bookings WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ item });
});

router.put('/repairs/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM repair_bookings WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Repair ticket not found.' });

  const b = req.body || {};
  db.prepare(`
    UPDATE repair_bookings
    SET customer_name = ?, phone = ?, device_brand = ?, device_model = ?, issue_type = ?,
        issue_description = ?, estimated_cost = ?, status = ?, admin_notes = ?, updated_at = datetime('now')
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
  const item = db.prepare('SELECT * FROM repair_bookings WHERE id = ?').get(id);
  res.json({ item });
});

router.delete('/repairs/:id', (req, res) => {
  db.prepare('DELETE FROM repair_bookings WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- CSC REQUESTS CRUD ---
router.get('/csc-requests', (req, res) => {
  const items = db.prepare('SELECT * FROM csc_requests ORDER BY id DESC').all();
  res.json({ items });
});

router.post('/csc-requests', (req, res) => {
  const { customer_name, phone, service_category, service_name, documents_note, fee, status, admin_notes } = req.body || {};
  if (!customer_name?.trim() || !phone?.trim() || !service_name?.trim()) {
    return res.status(400).json({ error: 'Customer name, phone, and service name are required.' });
  }
  const cnt = db.prepare('SELECT COUNT(*) AS c FROM csc_requests').get().c;
  let num = 201 + cnt;
  let reference_code = `SRM-C${num}`;
  while (db.prepare('SELECT 1 FROM csc_requests WHERE reference_code = ?').get(reference_code)) {
    num += 1;
    reference_code = `SRM-C${num}`;
  }

  const result = db
    .prepare(`
      INSERT INTO csc_requests (reference_code, customer_name, phone, service_category, service_name, documents_note, fee, status, admin_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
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
  const item = db.prepare('SELECT * FROM csc_requests WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ item });
});

router.put('/csc-requests/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM csc_requests WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'CSC request not found.' });

  const b = req.body || {};
  db.prepare(`
    UPDATE csc_requests
    SET customer_name = ?, phone = ?, service_category = ?, service_name = ?, documents_note = ?,
        fee = ?, status = ?, admin_notes = ?, updated_at = datetime('now')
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
  const item = db.prepare('SELECT * FROM csc_requests WHERE id = ?').get(id);
  res.json({ item });
});

router.delete('/csc-requests/:id', (req, res) => {
  db.prepare('DELETE FROM csc_requests WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- INQUIRIES CRUD ---
router.get('/inquiries', (req, res) => {
  const items = db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all();
  res.json({ items });
});

router.put('/inquiries/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Inquiry not found.' });
  const b = req.body || {};
  db.prepare('UPDATE inquiries SET status = ?, admin_notes = ? WHERE id = ?').run(
    b.status ?? existing.status,
    (b.admin_notes ?? existing.admin_notes).trim(),
    id
  );
  const item = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
  res.json({ item });
});

router.delete('/inquiries/:id', (req, res) => {
  db.prepare('DELETE FROM inquiries WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- SERVICES CRUD ---
router.get('/services', (req, res) => {
  const items = db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all();
  res.json({ items });
});

router.post('/services', (req, res) => {
  const { pillar, category, title, description, price_label, turnaround, is_active, sort_order } = req.body || {};
  if (!pillar?.trim() || !category?.trim() || !title?.trim()) {
    return res.status(400).json({ error: 'Pillar, category, and title are required.' });
  }
  const result = db
    .prepare(`
      INSERT INTO services (pillar, category, title, description, price_label, turnaround, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      pillar.trim(),
      category.trim(),
      title.trim(),
      (description || '').trim(),
      (price_label || 'Contact Shop').trim(),
      (turnaround || 'Same Day').trim(),
      is_active === false ? 0 : 1,
      Number(sort_order) || 50
    );
  const item = db.prepare('SELECT * FROM services WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ item });
});

router.put('/services/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Service not found.' });

  const b = req.body || {};
  db.prepare(`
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
  const item = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  res.json({ item });
});

router.delete('/services/:id', (req, res) => {
  db.prepare('DELETE FROM services WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- STORE SETTINGS ---
router.get('/settings', (req, res) => {
  const rows = db.prepare('SELECT key, value FROM store_settings').all();
  res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
});

router.put('/settings', (req, res) => {
  const updates = req.body || {};
  const stmt = db.prepare(
    'INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  for (const [key, value] of Object.entries(updates)) {
    if (typeof value === 'string') {
      stmt.run(key, value);
    }
  }
  const rows = db.prepare('SELECT key, value FROM store_settings').all();
  res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
});

export default router;
