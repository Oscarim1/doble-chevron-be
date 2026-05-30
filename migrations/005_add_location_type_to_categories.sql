-- =============================================================
-- MIGRACIÓN: Agregar location_type a categorías
-- Permite separar el catálogo del restaurante y la tienda
-- =============================================================

ALTER TABLE categories
  ADD COLUMN location_type ENUM('tienda', 'restaurante') NOT NULL DEFAULT 'tienda'
    COMMENT 'Localidad a la que pertenece esta categoría y sus productos'
    AFTER parent_id,
  ADD KEY idx_location_type (location_type);

-- =============================================================
-- VERIFICACIÓN
-- =============================================================
-- SELECT id, name, location_type FROM categories;
-- SELECT p.name, c.location_type FROM products p JOIN categories c ON c.id = p.category_id LIMIT 10;
