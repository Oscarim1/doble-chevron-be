ALTER TABLE products
  ADD COLUMN barcode VARCHAR(100) NULL AFTER name;

CREATE INDEX idx_products_barcode ON products (barcode);
