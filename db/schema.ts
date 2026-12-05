import { sql } from 'drizzle-orm';
import { integer, pgTable, serial, text } from 'drizzle-orm/pg-core';

export const adminUsernames = pgTable('admin_usernames', {
  identity_id: text().primaryKey(),
  email: text().notNull(),
  username: text().notNull().unique(),
});

export const products = pgTable('products', {
  id: serial().primaryKey(),
  name: text().notNull(),
  brand: text().notNull(),
  category: text().notNull(),
  subcategory: text().notNull(),
  price: integer().notNull(),
  mrp: integer().notNull(),
  stock_status: text().notNull().default('In Stock'),
  stock_qty: integer().notNull().default(10),
  specs: text().notNull().default(''),
  badge: text().notNull().default(''),
  featured: integer().notNull().default(0),
  created_at: text().notNull().default(sql`to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')`),
});

export const services = pgTable('services', {
  id: serial().primaryKey(),
  pillar: text().notNull(),
  category: text().notNull(),
  title: text().notNull(),
  description: text().notNull(),
  price_label: text().notNull(),
  turnaround: text().notNull().default('Same Day'),
  is_active: integer().notNull().default(1),
  sort_order: integer().notNull().default(0),
});

export const repairBookings = pgTable('repair_bookings', {
  id: serial().primaryKey(),
  ticket_code: text().notNull().unique(),
  customer_name: text().notNull(),
  phone: text().notNull(),
  device_brand: text().notNull(),
  device_model: text().notNull(),
  issue_type: text().notNull(),
  issue_description: text().notNull().default(''),
  estimated_cost: integer(),
  status: text().notNull().default('Pending'),
  admin_notes: text().notNull().default(''),
  created_at: text().notNull().default(sql`to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')`),
  updated_at: text().notNull().default(sql`to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')`),
});

export const cscRequests = pgTable('csc_requests', {
  id: serial().primaryKey(),
  reference_code: text().notNull().unique(),
  customer_name: text().notNull(),
  phone: text().notNull(),
  service_category: text().notNull(),
  service_name: text().notNull(),
  documents_note: text().notNull().default(''),
  fee: integer(),
  status: text().notNull().default('Received'),
  admin_notes: text().notNull().default(''),
  created_at: text().notNull().default(sql`to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')`),
  updated_at: text().notNull().default(sql`to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')`),
});

export const inquiries = pgTable('inquiries', {
  id: serial().primaryKey(),
  customer_name: text().notNull(),
  phone: text().notNull(),
  inquiry_type: text().notNull(),
  subject: text().notNull().default(''),
  message: text().notNull().default(''),
  status: text().notNull().default('New'),
  admin_notes: text().notNull().default(''),
  created_at: text().notNull().default(sql`to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')`),
});

export const storeSettings = pgTable('store_settings', {
  key: text().primaryKey(),
  value: text().notNull(),
});
