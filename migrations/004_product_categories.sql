-- =============================================================
-- MIGRACIÓN: Sistema de Categorías para Productos
-- Ejecutar en MySQL 8
-- =============================================================

-- 1. Crear tabla de categorías (soporta jerarquía: categoría > subcategoría)
CREATE TABLE categories (
  id         CHAR(36)     NOT NULL DEFAULT (UUID()),
  name       VARCHAR(100) NOT NULL,
  slug       VARCHAR(100) NOT NULL,
  description TEXT         DEFAULT NULL,
  parent_id  CHAR(36)     DEFAULT NULL COMMENT 'NULL = categoría raíz, valor = subcategoría',
  is_active  TINYINT(1)   NOT NULL DEFAULT 1,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY unique_slug (slug),
  KEY idx_parent_id (parent_id),
  KEY idx_is_active (is_active),
  CONSTRAINT fk_category_parent FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 2. Agregar category_id a productos (FK a la nueva tabla)
ALTER TABLE products
  ADD COLUMN category_id CHAR(36) DEFAULT NULL AFTER sub_category,
  ADD KEY idx_products_category_id (category_id),
  ADD CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;

-- 3. Insertar categorías base a partir de los datos existentes en products
--    (migra los valores únicos de la columna category hacia la nueva tabla)
INSERT INTO categories (id, name, slug, is_active)
SELECT
  UUID(),
  category,
  LOWER(REPLACE(REPLACE(TRIM(category), ' ', '-'), 'á', 'a')),
  1
FROM products
WHERE category IS NOT NULL AND category != ''
GROUP BY category
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 4. Asignar category_id en products apuntando a la categoría correspondiente
UPDATE products p
JOIN categories c ON c.name = p.category
SET p.category_id = c.id
WHERE p.category IS NOT NULL AND p.category != '';

-- =============================================================
-- VERIFICACIÓN
-- =============================================================
-- SELECT * FROM categories;
-- SELECT id, name, category, category_id FROM products LIMIT 10;
-- DESCRIBE categories;
