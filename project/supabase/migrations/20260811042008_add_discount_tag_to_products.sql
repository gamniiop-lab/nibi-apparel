/*
# Add discount_tag column to products table

1. Modified Tables
- `products`
  - New column `discount_tag` (text, nullable) — stores a custom manual badge text
    entered by the admin (e.g. "১০% ছাড়", "২০% OFF", "স্পেশাল অফার").
    When non-null and non-empty, it is displayed directly as a styled badge on the
    product image card, replacing the previous auto-calculated discount percentage.

2. Security
- No RLS or policy changes. The existing policies on `products` remain unchanged.

3. Important Notes
- This is an additive migration only — no existing columns are altered or dropped.
- The `price` and `discount_price` columns remain as-is; the admin continues to set
  them manually. `discount_tag` is purely a display-label field with no enforced
  calculation logic.
*/