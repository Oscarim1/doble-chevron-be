import * as categoryService from '../services/categoryService.js';

export const getCategories = async (req, res) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const parentId = req.query.parentId !== undefined
      ? (req.query.parentId === 'null' ? null : req.query.parentId)
      : undefined;

    const locationType = req.query.locationType || undefined;
    const categories = await categoryService.getAllCategories({ includeInactive, parentId, locationType });
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCategoryById = async (req, res) => {
  try {
    const category = await categoryService.getCategoryById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCategoryWithProducts = async (req, res) => {
  try {
    const category = await categoryService.getCategoryWithProducts(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const VALID_LOCATION_TYPES = ['tienda', 'restaurante'];

export const createCategory = async (req, res) => {
  const { name, description, parent_id, is_active, location_type } = req.body;
  if (!name) return res.status(400).json({ message: 'name is required' });
  if (location_type && !VALID_LOCATION_TYPES.includes(location_type))
    return res.status(400).json({ message: 'location_type must be tienda or restaurante' });
  try {
    const category = await categoryService.createCategory({ name, description, parent_id, is_active, location_type });
    res.status(201).json(category);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A category with that name already exists' });
    }
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateCategory = async (req, res) => {
  const { name, description, parent_id, is_active, location_type } = req.body;
  if (location_type && !VALID_LOCATION_TYPES.includes(location_type))
    return res.status(400).json({ message: 'location_type must be tienda or restaurante' });
  try {
    const updated = await categoryService.updateCategory(req.params.id, { name, description, parent_id, is_active, location_type });
    if (!updated) return res.status(404).json({ message: 'Category not found' });
    res.json(updated);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A category with that name already exists' });
    }
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const deleted = await categoryService.deleteCategory(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
