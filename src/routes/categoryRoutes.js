import express from 'express';
import {
  getCategories,
  getCategoryById,
  getCategoryWithProducts,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { verificarToken } from '../middlewares/authMiddleware.js';
import { tieneRol } from '../middlewares/roleMiddleware.js';

const router = express.Router();

router.use(verificarToken);

// Consultas (cualquier usuario autenticado)
router.get('/', getCategories);
router.get('/:id', getCategoryById);
router.get('/:id/products', getCategoryWithProducts);

// Modificaciones (solo admin)
router.post('/', tieneRol('admin'), createCategory);
router.put('/:id', tieneRol('admin'), updateCategory);
router.delete('/:id', tieneRol('admin'), deleteCategory);

export default router;
