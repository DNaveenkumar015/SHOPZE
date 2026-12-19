import express from 'express';
import {
  createOrder,
  getMyOrders,
  getSellerOrders,
  getAllOrders,
  getDeliveryOrders,
  getOrderById,
  updateOrderStatus,
  assignDeliveryPartner,
  cancelOrder,
  requestReturn,
  handleReturnDecision
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/seller', authorize('seller', 'admin'), getSellerOrders);
router.get('/admin', authorize('admin'), getAllOrders);
router.get('/delivery', authorize('delivery', 'admin'), getDeliveryOrders);

router.get('/:id', getOrderById);
router.put('/:id/status', authorize('seller', 'admin', 'delivery'), updateOrderStatus);
router.put('/:id/assign-delivery', authorize('admin'), assignDeliveryPartner);
router.put('/:id/cancel', cancelOrder);
router.post('/:id/return', requestReturn);
router.put('/:id/return', authorize('seller', 'admin', 'delivery'), handleReturnDecision);

export default router;
