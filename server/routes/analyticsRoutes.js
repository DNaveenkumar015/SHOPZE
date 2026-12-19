import express from 'express';
import { getSellerAnalytics, getAdminAnalytics } from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/seller', protect, authorize('seller', 'admin'), getSellerAnalytics);
router.get('/admin', protect, authorize('admin'), getAdminAnalytics);

export default router;
