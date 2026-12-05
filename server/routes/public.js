import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

function getSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM store_settings').all();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

function cleanPhone(phone) {
  return String(phone || '').replace(/\D/g, '').slice(-10);
}

function generateCode(prefix, table, column) {
  const row = db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get();
  let num = 101 + (row?.cnt || 0) + Math.floor(Math.random() * 50);
  let code = `${prefix}${num}`;
  const exists = db.prepare(`SELECT 1 FROM ${table} WHERE ${column} = ?`);
  while (exists.get(code)) {
    num += 1;
    code = `${prefix}${num}`;
  }
  return code;
}

router.get('/bootstrap', (req, res) => {
  const settings = getSettingsMap();
  const featuredProducts = db
    .prepare('SELECT * FROM products WHERE featured = 1 ORDER BY id ASC')
    .all();
  const services = db
    .prepare('SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const counts = {
    smartphones: db.prepare("SELECT COUNT(*) AS c FROM products WHERE category = 'smartphone'").get().c,
    keypad: db.prepare("SELECT COUNT(*) AS c FROM products WHERE category = 'keypad'").get().c,
    accessories: db.prepare("SELECT COUNT(*) AS c FROM products WHERE category = 'accessory'").get().c,
    services: services.length,
  };
  res.json({ settings, featuredProducts, services, counts });
});

router.get('/products', (req, res) => {
  const { category, brand, subcategory, search, inStockOnly } = req.query;
  const conditions = [];
  const params = [];

  if (category && category !== 'all') {
    conditions.push('category = ?');
    params.push(category);
  }
  if (brand && brand !== 'all') {
    conditions.push('brand = ?');
    params.push(brand);
  }
  if (subcategory && subcategory !== 'all') {
    conditions.push('subcategory = ?');
    params.push(subcategory);
  }
  if (inStockOnly === 'true') {
    conditions.push("stock_status != 'Out of Stock'");
  }
  if (search && String(search).trim()) {
    const term = `%${String(search).trim()}%`;
    conditions.push('(name LIKE ? OR brand LIKE ? OR specs LIKE ? OR subcategory LIKE ?)');
    params.push(term, term, term, term);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const items = db
    .prepare(`SELECT * FROM products ${whereClause} ORDER BY featured DESC, id ASC`)
    .all(...params);

  const brands = db
    .prepare('SELECT DISTINCT brand FROM products ORDER BY brand ASC')
    .all()
    .map((r) => r.brand);
  const subcategories = db
    .prepare('SELECT DISTINCT subcategory FROM products ORDER BY subcategory ASC')
    .all()
    .map((r) => r.subcategory);

  res.json({ items, brands, subcategories });
});

router.get('/services', (req, res) => {
  const { pillar, search } = req.query;
  const conditions = ['is_active = 1'];
  const params = [];

  if (pillar && pillar !== 'all') {
    conditions.push('pillar = ?');
    params.push(pillar);
  }
  if (search && String(search).trim()) {
    const term = `%${String(search).trim()}%`;
    conditions.push('(title LIKE ? OR description LIKE ? OR category LIKE ?)');
    params.push(term, term, term);
  }

  const items = db
    .prepare(`SELECT * FROM services WHERE ${conditions.join(' AND ')} ORDER BY sort_order ASC, id ASC`)
    .all(...params);

  res.json({ items });
});

router.post('/repairs', (req, res) => {
  const { customer_name, phone, device_brand, device_model, issue_type, issue_description } = req.body || {};
  if (!customer_name?.trim() || !phone?.trim() || !device_brand?.trim() || !device_model?.trim() || !issue_type?.trim()) {
    return res.status(400).json({ error: 'Name, phone, device brand, model, and issue type are required.' });
  }
  const ticket_code = generateCode('SRM-R', 'repair_bookings', 'ticket_code');
  const result = db
    .prepare(`
      INSERT INTO repair_bookings (ticket_code, customer_name, phone, device_brand, device_model, issue_type, issue_description, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')
    `)
    .run(
      ticket_code,
      customer_name.trim(),
      cleanPhone(phone) || phone.trim(),
      device_brand.trim(),
      device_model.trim(),
      issue_type.trim(),
      (issue_description || '').trim()
    );

  const booking = db.prepare('SELECT * FROM repair_bookings WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ booking, message: `Repair ticket ${ticket_code} created successfully!` });
});

router.post('/csc-requests', (req, res) => {
  const { customer_name, phone, service_category, service_name, documents_note } = req.body || {};
  if (!customer_name?.trim() || !phone?.trim() || !service_name?.trim()) {
    return res.status(400).json({ error: 'Name, phone, and service name are required.' });
  }
  const reference_code = generateCode('SRM-C', 'csc_requests', 'reference_code');
  const result = db
    .prepare(`
      INSERT INTO csc_requests (reference_code, customer_name, phone, service_category, service_name, documents_note, status)
      VALUES (?, ?, ?, ?, ?, ?, 'Received')
    `)
    .run(
      reference_code,
      customer_name.trim(),
      cleanPhone(phone) || phone.trim(),
      (service_category || 'Grahak Seva Kendra').trim(),
      service_name.trim(),
      (documents_note || '').trim()
    );

  const request = db.prepare('SELECT * FROM csc_requests WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ request, message: `CSC request ${reference_code} submitted successfully!` });
});

router.post('/inquiries', (req, res) => {
  const { customer_name, phone, inquiry_type, subject, message } = req.body || {};
  if (!customer_name?.trim() || !phone?.trim()) {
    return res.status(400).json({ error: 'Name and phone number are required.' });
  }
  const result = db
    .prepare(`
      INSERT INTO inquiries (customer_name, phone, inquiry_type, subject, message, status)
      VALUES (?, ?, ?, ?, ?, 'New')
    `)
    .run(
      customer_name.trim(),
      cleanPhone(phone) || phone.trim(),
      (inquiry_type || 'General').trim(),
      (subject || '').trim(),
      (message || '').trim()
    );

  const inquiry = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ inquiry, message: 'Thank you! Anshu Gupta / our team will contact you shortly.' });
});

router.get('/track', (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return res.status(400).json({ error: 'Enter a Ticket Code (e.g. SRM-R101) or 10-digit Phone Number.' });
  }

  const upper = q.toUpperCase();
  const digits = cleanPhone(q);

  let repairs = [];
  let cscRequests = [];

  if (upper.startsWith('SRM-')) {
    repairs = db
      .prepare('SELECT ticket_code, customer_name, device_brand, device_model, issue_type, estimated_cost, status, admin_notes, created_at, updated_at FROM repair_bookings WHERE UPPER(ticket_code) = ?')
      .all(upper);
    cscRequests = db
      .prepare('SELECT reference_code, customer_name, service_category, service_name, fee, status, admin_notes, created_at, updated_at FROM csc_requests WHERE UPPER(reference_code) = ?')
      .all(upper);
  } else if (digits.length >= 10) {
    repairs = db
      .prepare('SELECT ticket_code, customer_name, device_brand, device_model, issue_type, estimated_cost, status, admin_notes, created_at, updated_at FROM repair_bookings WHERE phone LIKE ? ORDER BY id DESC')
      .all(`%${digits}`);
    cscRequests = db
      .prepare('SELECT reference_code, customer_name, service_category, service_name, fee, status, admin_notes, created_at, updated_at FROM csc_requests WHERE phone LIKE ? ORDER BY id DESC')
      .all(`%${digits}`);
  } else {
    repairs = db
      .prepare('SELECT ticket_code, customer_name, device_brand, device_model, issue_type, estimated_cost, status, admin_notes, created_at, updated_at FROM repair_bookings WHERE UPPER(ticket_code) LIKE ? ORDER BY id DESC')
      .all(`%${upper}%`);
    cscRequests = db
      .prepare('SELECT reference_code, customer_name, service_category, service_name, fee, status, admin_notes, created_at, updated_at FROM csc_requests WHERE UPPER(reference_code) LIKE ? ORDER BY id DESC')
      .all(`%${upper}%`);
  }

  res.json({ repairs, cscRequests });
});

export default router;
