import express from 'express';
import {
  getUsers,
  updateUserStatusOrRole,
  updateSellerApproval,
  getDeliveryPartners,
  getPublicBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getPayouts,
  createPayout,
  updatePayoutStatus,
  getPlatformSettings,
  updatePlatformSettings
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public storefront routes
router.get('/banners/public', getPublicBanners);
router.get('/settings/public', getPlatformSettings);

// Seller & Admin payouts
router.get('/payouts', protect, authorize('seller', 'admin'), getPayouts);

// Admin-only routes
router.get('/users', protect, authorize('admin'), getUsers);
router.put('/users/:id', protect, authorize('admin'), updateUserStatusOrRole);
router.put('/sellers/:id', protect, authorize('admin'), updateSellerApproval);
router.get('/delivery-partners', protect, authorize('admin'), getDeliveryPartners);

router.get('/banners', protect, authorize('admin'), getAllBanners);
router.post('/banners', protect, authorize('admin'), createBanner);
router.put('/banners/:id', protect, authorize('admin'), updateBanner);
router.delete('/banners/:id', protect, authorize('admin'), deleteBanner);

router.post('/payouts', protect, authorize('admin'), createPayout);
router.put('/payouts/:id', protect, authorize('admin'), updatePayoutStatus);

router.get('/settings', protect, authorize('admin'), getPlatformSettings);
router.put('/settings', protect, authorize('admin'), updatePlatformSettings);

export default router;
