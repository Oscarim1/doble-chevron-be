-- =============================================================
-- MIGRACIÓN: Agregar employee_id a stock_movements
-- Ejecutar en MySQL 8
-- =============================================================

-- Agregar columna employee_id para registrar qué empleado consumió
ALTER TABLE stock_movements
ADD COLUMN employee_id CHAR(36) DEFAULT NULL COMMENT 'ID del empleado que consumió (para tipo consumo_empleado)'
AFTER user_id;

-- Agregar índice para búsquedas por empleado
ALTER TABLE stock_movements
ADD KEY idx_employee_id (employee_id);

-- =============================================================
-- VERIFICACIÓN
-- =============================================================
-- DESCRIBE stock_movements;
