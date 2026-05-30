import * as productService from '../services/productService.js';

export const getProductByBarcode = async (req, res) => {
  const { barcode } = req.params;
  try {
    const product = await productService.getProductByBarcode(barcode);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getProducts = async (req, res) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const categoryId = req.query.categoryId || undefined;
    const locationType = req.query.locationType || undefined;
    const products = await productService.getAllProducts({ includeInactive, categoryId, locationType });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const product = await productService.getProductById(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createProduct = async (req, res) => {
  const { name, price, points, image_url, description, precio_puntos, category, sub_category, category_id, is_active, barcode } = req.body;
  if (!name || price == null)
    return res.status(400).json({ message: 'name and price are required' });
  try {
    const product = await productService.createProduct({ name, price, points, image_url, description, precio_puntos, category, sub_category, category_id, is_active, barcode });
    res.status(201).json(product);
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ message: 'category_id does not exist' });
    }
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, price, points, image_url, description, precio_puntos, category, sub_category, category_id, is_active, barcode } = req.body;
  try {
    const updated = await productService.updateProduct(id, { name, price, points, image_url, description, precio_puntos, category, sub_category, category_id, is_active, barcode });
    if (!updated) return res.status(404).json({ message: 'Product not found' });
    res.json(updated);
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ message: 'category_id does not exist' });
    }
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await productService.deleteProduct(id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
