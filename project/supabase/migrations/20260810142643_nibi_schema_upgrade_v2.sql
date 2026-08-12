/*
# NIBI Schema Upgrade — Categories, Payments, Social, Storage

## Overview
Upgrades the NIBI schema to support dynamic categories, advance payment verification,
social media management, admin password change, and direct product image uploads.
Preserves all existing tables and data — only adds new columns/tables.

## New Tables

### categories
- `id` (uuid, PK)
- `name` (text): Bengali display name, e.g. "প্রিন্টেড শার্ট"
- `slug` (text, unique): URL-safe key, e.g. "printed_shirt"
- `created_at` (timestamptz)

## Modified Tables

### products
- Added `category_id` (uuid, nullable, FK → categories.id) — replaces text `category` going forward.
  The legacy `category` text column is kept for backward compatibility (no data loss).
- Added `image_url` (text, nullable) — primary image URL (storage path). Legacy `images` text[] kept.

### orders
- Added `payment_sender_number` (text, nullable) — sender mobile for advance payment.
- Added `transaction_id` (text, nullable) — Bkash/Nagad TrxID.
  Legacy `advance_payment_trx_id` kept.

### settings
- Added `admin_password` (text, default '@@@@') — changeable admin password.
- Added `social_links_json` (jsonb) — { tiktok, facebook, youtube, instagram } URLs.

## Storage
- Creates public bucket `product-images` for direct image uploads.
- Policies: anyone can read; anon+authenticated can upload/update/delete.

## Security (RLS)
- categories: anon+authenticated full CRUD (single-tenant, no auth screen).
- storage bucket policies for public read + anon upload.
*/

-- ===== categories table =====
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_categories" ON categories;
CREATE POLICY "anon_select_categories" ON categories FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_categories" ON categories;
CREATE POLICY "anon_insert_categories" ON categories FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_categories" ON categories;
CREATE POLICY "anon_update_categories" ON categories FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_categories" ON categories;
CREATE POLICY "anon_delete_categories" ON categories FOR DELETE
  TO anon, authenticated USING (true);

-- Insert default categories (idempotent via slug uniqueness)
INSERT INTO categories (name, slug) VALUES
  ('প্রিন্টেড শার্ট', 'printed_shirt'),
  ('পোলো টি-শার্ট', 'polo_tshirt'),
  ('ট্রাউজার ও প্যান্ট', 'trouser_pant')
ON CONFLICT (slug) DO NOTHING;

-- ===== products: add category_id + image_url =====
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'category_id') THEN
    ALTER TABLE products ADD COLUMN category_id uuid REFERENCES categories(id) ON DELETE SET NULL;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'image_url') THEN
    ALTER TABLE products ADD COLUMN image_url text;
  END IF;
END $$;

-- Backfill category_id from legacy category text for existing products
UPDATE products p
SET category_id = c.id
FROM categories c
WHERE p.category_id IS NULL AND p.category = c.slug;

-- Backfill image_url from first image in images array for existing products
UPDATE products
SET image_url = images[1]
WHERE image_url IS NULL AND array_length(images, 1) > 0;

CREATE INDEX IF NOT EXISTS idx_products_category_id ON products (category_id);

-- ===== orders: add payment_sender_number + transaction_id =====
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'payment_sender_number') THEN
    ALTER TABLE orders ADD COLUMN payment_sender_number text;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'transaction_id') THEN
    ALTER TABLE orders ADD COLUMN transaction_id text;
  END IF;
END $$;

-- ===== settings: add admin_password + social_links_json =====
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'settings' AND column_name = 'admin_password') THEN
    ALTER TABLE settings ADD COLUMN admin_password text NOT NULL DEFAULT '@@@@';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'settings' AND column_name = 'social_links_json') THEN
    ALTER TABLE settings ADD COLUMN social_links_json jsonb NOT NULL DEFAULT
      '{"tiktok":"","facebook":"","youtube":"","instagram":""}'::jsonb;
  END IF;
END $$;

-- ===== Storage bucket for product images =====
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,  -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: public read, anon upload/update/delete
DROP POLICY IF EXISTS "public_read_product_images" ON storage.objects;
CREATE POLICY "public_read_product_images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "anon_upload_product_images" ON storage.objects;
CREATE POLICY "anon_upload_product_images" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'product-images');

DROP POLICY IF EXISTS "anon_update_product_images" ON storage.objects;
CREATE POLICY "anon_update_product_images" ON storage.objects
  FOR UPDATE TO anon, authenticated
  USING (bucket_id = 'product-images') WITH CHECK (bucket_id = 'product-images');

DROP POLICY IF EXISTS "anon_delete_product_images" ON storage.objects;
CREATE POLICY "anon_delete_product_images" ON storage.objects
  FOR DELETE TO anon, authenticated
  USING (bucket_id = 'product-images');
