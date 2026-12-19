import express from 'express';
import {
  getInventoryOverview,
  adjustStock,
  getStockLogs
} from '../controllers/inventoryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('seller', 'admin'));
router.get('/', getInventoryOverview);
router.get('/logs', getStockLogs);
router.put('/:productId/adjust', adjustStock);

export default router;
