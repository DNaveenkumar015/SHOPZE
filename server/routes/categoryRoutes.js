import express from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getCategories);
router.post('/', protect, authorize('admin', 'seller'), createCategory);
router.put('/:id', protect, authorize('admin', 'seller'), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

export default router;
