import { pool } from '../config/db.js';
import { randomUUID } from 'crypto';

function buildSlug(name) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .trim('-');
}

export async function getAllCategories({ includeInactive = false, parentId = undefined, locationType = undefined } = {}) {
  let query = `
    SELECT c.*,
           p.name AS parent_name
    FROM categories c
    LEFT JOIN categories p ON p.id = c.parent_id
  `;
  const params = [];
  const conditions = [];

  if (!includeInactive) conditions.push('c.is_active = 1');

  if (parentId === null) {
    conditions.push('c.parent_id IS NULL');
  } else if (parentId) {
    conditions.push('c.parent_id = ?');
    params.push(parentId);
  }

  if (locationType) {
    conditions.push('c.location_type = ?');
    params.push(locationType);
  }

  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY c.name ASC';

  const [rows] = await pool.query(query, params);
  return rows;
}

export async function getCategoryById(id) {
  const [rows] = await pool.query(
    `SELECT c.*, p.name AS parent_name
     FROM categories c
     LEFT JOIN categories p ON p.id = c.parent_id
     WHERE c.id = ?`,
    [id]
  );
  return rows[0] || null;
}

export async function createCategory({ name, description, parent_id, is_active, location_type }) {
  const id = randomUUID();
  const slug = buildSlug(name);

  await pool.query(
    `INSERT INTO categories (id, name, slug, description, parent_id, location_type, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, name, slug, description || null, parent_id || null, location_type || 'tienda', is_active ?? 1]
  );

  return getCategoryById(id);
}

export async function updateCategory(id, { name, description, parent_id, is_active, location_type }) {
  const existing = await getCategoryById(id);
  if (!existing) return null;

  const newName = name ?? existing.name;
  const newSlug = name ? buildSlug(name) : existing.slug;

  await pool.query(
    `UPDATE categories
     SET name = ?, slug = ?, description = ?, parent_id = ?, location_type = ?, is_active = ?, updated_at = NOW()
     WHERE id = ?`,
    [
      newName,
      newSlug,
      description !== undefined ? (description || null) : existing.description,
      parent_id !== undefined ? (parent_id || null) : existing.parent_id,
      location_type ?? existing.location_type,
      is_active ?? existing.is_active,
      id
    ]
  );

  return getCategoryById(id);
}

export async function deleteCategory(id) {
  const existing = await getCategoryById(id);
  if (!existing) return false;
  await pool.query('DELETE FROM categories WHERE id = ?', [id]);
  return true;
}

export async function getCategoryWithProducts(id) {
  const category = await getCategoryById(id);
  if (!category) return null;

  const [products] = await pool.query(
    `SELECT id, name, price, barcode, is_active FROM products WHERE category_id = ? ORDER BY name ASC`,
    [id]
  );

  return { ...category, products };
}
