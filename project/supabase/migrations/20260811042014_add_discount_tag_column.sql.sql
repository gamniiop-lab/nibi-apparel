DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'discount_tag'
  ) THEN
    ALTER TABLE products ADD COLUMN discount_tag text;
  END IF;
END $$;