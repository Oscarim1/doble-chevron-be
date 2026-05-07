-- =============================================================
-- MIGRACIÓN: Sistema de Control de Stock por Ubicaciones
-- Ejecutar en MySQL 8
-- =============================================================

-- 1. Agregar columna track_stock a products
ALTER TABLE products
ADD COLUMN track_stock TINYINT(1) NOT NULL DEFAULT 0
COMMENT 'Si es 1, el producto se controla por stock';

-- 2. Crear tabla de ubicaciones
CREATE TABLE locations (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL,
  type ENUM('bodega', 'vitrina', 'maquina', 'local') NOT NULL DEFAULT 'bodega',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY unique_location_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 3. Crear tabla de stock por producto/ubicación
CREATE TABLE product_stock (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  product_id CHAR(36) NOT NULL,
  location_id CHAR(36) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  min_quantity INT NOT NULL DEFAULT 0 COMMENT 'Cantidad mínima para alertas',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY unique_product_location (product_id, location_id),
  KEY idx_product_id (product_id),
  KEY idx_location_id (location_id),
  CONSTRAINT fk_product_stock_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_product_stock_location FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 4. Crear tabla de movimientos de stock (auditoría)
CREATE TABLE stock_movements (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  product_id CHAR(36) NOT NULL,
  from_location_id CHAR(36) DEFAULT NULL COMMENT 'NULL si entra al sistema (compra)',
  to_location_id CHAR(36) DEFAULT NULL COMMENT 'NULL si sale del sistema (venta)',
  quantity INT NOT NULL,
  type ENUM('compra_proveedor', 'reposicion', 'venta', 'consumo_empleado', 'ajuste', 'merma') NOT NULL,
  user_id CHAR(36) DEFAULT NULL COMMENT 'Usuario que registra el movimiento',
  reference_table VARCHAR(50) DEFAULT NULL COMMENT 'Tabla relacionada (ej: orders)',
  reference_id CHAR(36) DEFAULT NULL COMMENT 'ID del registro relacionado',
  notes TEXT DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_product_id (product_id),
  KEY idx_from_location (from_location_id),
  KEY idx_to_location (to_location_id),
  KEY idx_type (type),
  KEY idx_created_at (created_at),
  KEY idx_reference (reference_table, reference_id),
  CONSTRAINT fk_movement_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_movement_from_location FOREIGN KEY (from_location_id) REFERENCES locations(id) ON DELETE SET NULL,
  CONSTRAINT fk_movement_to_location FOREIGN KEY (to_location_id) REFERENCES locations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 5. Insertar ubicaciones iniciales
INSERT INTO locations (id, name, type, is_active) VALUES
  (UUID(), 'Bodega Principal', 'bodega', 1),
  (UUID(), 'Enfriadora Local', 'vitrina', 1);

-- =============================================================
-- VERIFICACIÓN
-- =============================================================
-- Ejecutar después de la migración para verificar:
-- SELECT * FROM locations;
-- DESCRIBE products;
-- DESCRIBE product_stock;
-- DESCRIBE stock_movements;
