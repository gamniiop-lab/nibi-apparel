/*
# NIBI E-Commerce Schema

## Overview
Creates the database schema for NIBI (নিবি), a Bengali apparel brand e-commerce app.
Single-tenant, no customer authentication — admin access is gated by a client-side password.

## New Tables

### products
- `id` (uuid, PK): Unique product identifier
- `title` (text): Product name in Bengali
- `price` (numeric): Regular price in BDT (Taka)
- `discount_price` (numeric, nullable): Discounted/sale price in BDT
- `category` (text): One of 'printed_shirt', 'polo_tshirt', 'trouser_pant'
- `images` (text[]): Array of image URLs
- `sizes_available` (text[]): Available sizes, e.g. ['M','L','XL']
- `is_in_stock` (boolean): Whether the product is currently available
- `created_at` (timestamptz): Creation timestamp

### orders
- `id` (uuid, PK): Unique order identifier
- `customer_name` (text): Customer's full name
- `whatsapp_number` (text): Contact phone/WhatsApp number
- `full_address` (text): Delivery address
- `selected_size` (text): Chosen size for the product
- `product_id` (uuid, FK → products.id): The ordered product
- `status` (text): Order status — 'pending', 'confirmed', 'delivered', 'cancelled'
- `advance_payment_trx_id` (text, nullable): bKash/Nagad advance payment transaction ID
- `created_at` (timestamptz): Order timestamp

### settings
- `id` (int, PK): Always 1 — single-row table
- `notice_text` (text): Top announcement bar message
- `bkash_number` (text): bKash number for advance payment
- `nagad_number` (text): Nagad number for advance payment

## Security (RLS)
- All tables have RLS enabled.
- All tables allow anon + authenticated full CRUD (single-tenant, no auth screen).
- The admin password gate is enforced client-side as specified by the brand.
*/

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  price numeric NOT NULL DEFAULT 0,
  discount_price numeric,
  category text NOT NULL DEFAULT 'printed_shirt',
  images text[] NOT NULL DEFAULT '{}',
  sizes_available text[] NOT NULL DEFAULT '{"M","L","XL"}',
  is_in_stock boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_products" ON products;
CREATE POLICY "anon_select_products" ON products FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_products" ON products;
CREATE POLICY "anon_insert_products" ON products FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_products" ON products;
CREATE POLICY "anon_update_products" ON products FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_products" ON products;
CREATE POLICY "anon_delete_products" ON products FOR DELETE
  TO anon, authenticated USING (true);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  whatsapp_number text NOT NULL,
  full_address text NOT NULL,
  selected_size text NOT NULL DEFAULT 'M',
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending',
  advance_payment_trx_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_orders" ON orders;
CREATE POLICY "anon_select_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_orders" ON orders;
CREATE POLICY "anon_update_orders" ON orders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_orders" ON orders;
CREATE POLICY "anon_delete_orders" ON orders FOR DELETE
  TO anon, authenticated USING (true);

-- Settings table (single row, id = 1)
CREATE TABLE IF NOT EXISTS settings (
  id int PRIMARY KEY DEFAULT 1,
  notice_text text NOT NULL DEFAULT 'আমাদের সরাসরি শোরুম: ভালুকা বাস স্ট্যান্ড (প্রতি শুক্রবার বিকেল ৩টা থেকে রাত ১০টা)',
  bkash_number text NOT NULL DEFAULT '01624849803',
  nagad_number text NOT NULL DEFAULT '01896212873',
  CONSTRAINT single_row CHECK (id = 1)
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_settings" ON settings;
CREATE POLICY "anon_select_settings" ON settings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_settings" ON settings;
CREATE POLICY "anon_insert_settings" ON settings FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_settings" ON settings;
CREATE POLICY "anon_update_settings" ON settings FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_settings" ON settings;
CREATE POLICY "anon_delete_settings" ON settings FOR DELETE
  TO anon, authenticated USING (true);

-- Insert default settings row
INSERT INTO settings (id) VALUES (1)
  ON CONFLICT (id) DO NOTHING;

-- Index for sorting products by newest
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
