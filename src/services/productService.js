import { pool } from '../config/db.js';
import { randomUUID } from 'crypto';

const PRODUCT_SELECT = `
  SELECT p.*,
         c.id            AS cat_id,
         c.name          AS cat_name,
         c.slug          AS cat_slug,
         c.location_type AS cat_location_type,
         cp.id           AS cat_parent_id,
         cp.name         AS cat_parent_name
  FROM products p
  LEFT JOIN categories c  ON c.id  = p.category_id
  LEFT JOIN categories cp ON cp.id = c.parent_id
`;

export async function getAllProducts({ includeInactive = false, categoryId, locationType } = {}) {
  let query = PRODUCT_SELECT;
  const params = [];
  const conditions = [];

  if (!includeInactive) conditions.push('p.is_active = 1');
  if (categoryId) { conditions.push('p.category_id = ?'); params.push(categoryId); }
  if (locationType) { conditions.push('c.location_type = ?'); params.push(locationType); }

  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY p.price ASC';

  const [rows] = await pool.query(query, params);
  return rows.map(formatProduct);
}

export async function getProductById(id) {
  const [rows] = await pool.query(PRODUCT_SELECT + ' WHERE p.id = ?', [id]);
  return rows[0] ? formatProduct(rows[0]) : undefined;
}

export async function getProductByBarcode(barcode) {
  const [rows] = await pool.query(PRODUCT_SELECT + ' WHERE p.barcode = ? AND p.is_active = 1', [barcode]);
  return rows[0] ? formatProduct(rows[0]) : undefined;
}

function formatProduct(row) {
  const { cat_id, cat_name, cat_slug, cat_location_type, cat_parent_id, cat_parent_name, ...product } = row;
  product.category_info = cat_id
    ? { id: cat_id, name: cat_name, slug: cat_slug, location_type: cat_location_type, parent_id: cat_parent_id, parent_name: cat_parent_name }
    : null;
  return product;
}

export async function createProduct({ name, price, points, image_url, description, precio_puntos, category, sub_category, category_id, is_active, barcode }) {
  const id = randomUUID();
  await pool.query(
    `INSERT INTO products (id, name, price, points, image_url, description, precio_puntos, category, sub_category, category_id, is_active, barcode)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, name, price, points ?? 0, image_url || null, description || null, precio_puntos ?? 0, category || null, sub_category || null, category_id || null, is_active ?? true, barcode || null]
  );
  return getProductById(id);
}

export async function updateProduct(id, { name, price, points, image_url, description, precio_puntos, category, sub_category, category_id, is_active, barcode }) {
  const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
  if (rows.length === 0) return null;
  const product = rows[0];
  await pool.query(
    `UPDATE products
     SET name = ?, price = ?, points = ?, image_url = ?, description = ?, precio_puntos = ?,
         category = ?, sub_category = ?, category_id = ?, is_active = ?, barcode = ?, updated_at = NOW()
     WHERE id = ?`,
    [
      name ?? product.name,
      price ?? product.price,
      points ?? product.points,
      image_url ?? product.image_url,
      description ?? product.description,
      precio_puntos ?? product.precio_puntos,
      category ?? product.category,
      sub_category ?? product.sub_category,
      category_id !== undefined ? (category_id || null) : product.category_id,
      is_active ?? product.is_active,
      barcode !== undefined ? (barcode || null) : product.barcode,
      id
    ]
  );
  return getProductById(id);
}

export async function deleteProduct(id) {
  const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
  if (rows.length === 0) return false;
  await pool.query('DELETE FROM products WHERE id = ?', [id]);
  return true;
}
