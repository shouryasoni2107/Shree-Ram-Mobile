import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DB_PATH || path.join(dataDir, 'shreeram.db');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      category TEXT NOT NULL,       -- 'smartphone' | 'keypad' | 'accessory'
      subcategory TEXT NOT NULL,    -- e.g. '5G Smartphone', 'Keypad Feature Phone', 'Protection & Cases', 'Power & Charging', 'Audio & Storage', 'Gaming & Utility'
      price INTEGER NOT NULL,
      mrp INTEGER NOT NULL,
      stock_status TEXT NOT NULL DEFAULT 'In Stock', -- 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Pre-Order'
      stock_qty INTEGER NOT NULL DEFAULT 10,
      specs TEXT NOT NULL DEFAULT '',
      badge TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pillar TEXT NOT NULL,         -- 'repair' | 'csc' | 'banking'
      category TEXT NOT NULL,       -- e.g. 'Chip-Level & Motherboard', 'Identity Cards', 'Banking & AEPS', 'Telecom & Airtel MNP'
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      price_label TEXT NOT NULL,
      turnaround TEXT NOT NULL DEFAULT 'Same Day',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS repair_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      device_brand TEXT NOT NULL,
      device_model TEXT NOT NULL,
      issue_type TEXT NOT NULL,
      issue_description TEXT NOT NULL DEFAULT '',
      estimated_cost INTEGER DEFAULT NULL,
      status TEXT NOT NULL DEFAULT 'Pending', -- 'Pending' | 'Diagnosing' | 'Repairing' | 'Ready' | 'Delivered' | 'Cancelled'
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS csc_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      service_category TEXT NOT NULL,
      service_name TEXT NOT NULL,
      documents_note TEXT NOT NULL DEFAULT '',
      fee INTEGER DEFAULT NULL,
      status TEXT NOT NULL DEFAULT 'Received', -- 'Received' | 'Processing' | 'Ready for Pickup' | 'Completed' | 'Rejected'
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      inquiry_type TEXT NOT NULL,   -- 'Product Order' | 'Airtel MNP' | 'Banking / AEPS' | 'General'
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'New', -- 'New' | 'Contacted' | 'Closed'
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}
