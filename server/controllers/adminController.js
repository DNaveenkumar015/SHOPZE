import User from '../models/User.js';
import Banner from '../models/Banner.js';
import Payout from '../models/Payout.js';
import PlatformSetting from '../models/PlatformSetting.js';
import Order from '../models/Order.js';
import { createNotification } from '../utils/inventoryHelper.js';

export const getUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { 'sellerProfile.storeName': regex }];
    }
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatusOrRole = async (req, res, next) => {
  try {
    const { isActive, role } = req.body;
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    if (isActive !== undefined) user.isActive = isActive;
    if (role && ['customer', 'seller', 'admin', 'delivery'].includes(role)) user.role = role;

    await user.save();
    res.json({ success: true, message: 'User updated', data: user });
  } catch (error) {
    next(error);
  }
};

export const updateSellerApproval = async (req, res, next) => {
  try {
    const { approvalStatus, commissionRate } = req.body;
    const seller = await User.findOne({ _id: req.params.id, role: 'seller' }).select('-password');
    if (!seller) {
      res.status(404);
      throw new Error('Seller not found');
    }

    if (approvalStatus && ['pending', 'approved', 'rejected'].includes(approvalStatus)) {
      seller.sellerProfile.approvalStatus = approvalStatus;
    }
    if (commissionRate !== undefined) {
      seller.sellerProfile.commissionRate = Number(commissionRate);
    }

    await seller.save();

    if (approvalStatus) {
      await createNotification({
        user: seller._id,
        title: `Seller Account ${approvalStatus.toUpperCase()}`,
        message:
          approvalStatus === 'approved'
            ? 'Your seller store is now approved! You can start listing products.'
            : `Your seller status was updated to ${approvalStatus}.`,
        type: 'seller',
        link: '/seller/dashboard'
      });
    }

    res.json({ success: true, message: 'Seller settings updated', data: seller });
  } catch (error) {
    next(error);
  }
};

export const getDeliveryPartners = async (req, res, next) => {
  try {
    const partners = await User.find({ role: 'delivery', isActive: true }).select(
      'name email phone deliveryProfile'
    );
    res.json({ success: true, data: partners });
  } catch (error) {
    next(error);
  }
};

export const getPublicBanners = async (req, res, next) => {
  try {
    const banners = await Banner.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 });
    res.json({ success: true, data: banners });
  } catch (error) {
    next(error);
  }
};

export const getAllBanners = async (req, res, next) => {
  try {
    const banners = await Banner.find().sort({ sortOrder: 1, createdAt: -1 });
    res.json({ success: true, data: banners });
  } catch (error) {
    next(error);
  }
};

export const createBanner = async (req, res, next) => {
  try {
    const banner = await Banner.create(req.body);
    res.status(201).json({ success: true, message: 'Banner created', data: banner });
  } catch (error) {
    next(error);
  }
};

export const updateBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!banner) {
      res.status(404);
      throw new Error('Banner not found');
    }
    res.json({ success: true, message: 'Banner updated', data: banner });
  } catch (error) {
    next(error);
  }
};

export const deleteBanner = async (req, res, next) => {
  try {
    await Banner.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Banner deleted' });
  } catch (error) {
    next(error);
  }
};

export const getPayouts = async (req, res, next) => {
  try {
    const filter = req.user.role === 'seller' ? { seller: req.user._id } : {};
    const payouts = await Payout.find(filter)
      .populate('seller', 'name email sellerProfile.storeName sellerProfile.commissionRate')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: payouts });
  } catch (error) {
    next(error);
  }
};

export const createPayout = async (req, res, next) => {
  try {
    const { sellerId, grossAmount, periodLabel, note } = req.body;
    const seller = await User.findOne({ _id: sellerId, role: 'seller' });
    if (!seller) {
      res.status(404);
      throw new Error('Seller not found');
    }

    let gross = Number(grossAmount || 0);
    if (!gross) {
      const agg = await Order.aggregate([
        { $unwind: '$items' },
        { $match: { 'items.seller': seller._id, status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$items.subtotal' } } }
      ]);
      gross = agg[0]?.total || 0;
    }

    const rate = seller.sellerProfile?.commissionRate ?? 10;
    const commissionDeducted = Math.round((gross * rate) / 100);
    const netAmount = Math.max(0, gross - commissionDeducted);

    const payout = await Payout.create({
      seller: seller._id,
      grossAmount: gross,
      commissionDeducted,
      netAmount,
      periodLabel: periodLabel || 'Current Settlement Cycle',
      note: note || '',
      status: 'pending'
    });

    await createNotification({
      user: seller._id,
      title: 'New Payout Scheduled',
      message: `A payout of ₹${netAmount} (${periodLabel || 'Current Cycle'}) has been queued.`,
      type: 'payout',
      link: '/seller/payouts'
    });

    const populated = await Payout.findById(payout._id).populate(
      'seller',
      'name email sellerProfile.storeName'
    );
    res.status(201).json({ success: true, message: 'Payout created', data: populated });
  } catch (error) {
    next(error);
  }
};

export const updatePayoutStatus = async (req, res, next) => {
  try {
    const { status, referenceCode, note } = req.body;
    const allowedStatuses = ['pending', 'approved', 'paid', 'rejected'];
    if (!status || !allowedStatuses.includes(status)) {
      res.status(400);
      throw new Error(`Invalid payout status. Must be one of: ${allowedStatuses.join(', ')}`);
    }
    const payout = await Payout.findById(req.params.id);
    if (!payout) {
      res.status(404);
      throw new Error('Payout not found');
    }

    payout.status = status;
    if (referenceCode) payout.referenceCode = referenceCode;
    if (note !== undefined) payout.note = note;
    payout.processedBy = req.user._id;
    payout.processedAt = new Date();
    await payout.save();

    await createNotification({
      user: payout.seller,
      title: `Payout ${status.toUpperCase()}`,
      message: `Your payout of ₹${payout.netAmount} is now ${status}.`,
      type: 'payout',
      link: '/seller/payouts'
    });

    const populated = await Payout.findById(payout._id).populate(
      'seller',
      'name email sellerProfile.storeName'
    );
    res.json({ success: true, message: 'Payout updated', data: populated });
  } catch (error) {
    next(error);
  }
};

export const getPlatformSettings = async (req, res, next) => {
  try {
    let settings = await PlatformSetting.findOne({ key: 'default' });
    if (!settings) {
      settings = await PlatformSetting.create({ key: 'default' });
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

export const updatePlatformSettings = async (req, res, next) => {
  try {
    let settings = await PlatformSetting.findOne({ key: 'default' });
    if (!settings) {
      settings = new PlatformSetting({ key: 'default' });
    }

    const fields = [
      'platformName',
      'defaultCommissionRate',
      'taxRate',
      'shippingFee',
      'freeShippingThreshold',
      'lowStockGlobalThreshold',
      'supportEmail',
      'allowSellerAutoApprove',
      'maintenanceMode'
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) settings[f] = req.body[f];
    });

    await settings.save();
    res.json({ success: true, message: 'Platform settings updated', data: settings });
  } catch (error) {
    next(error);
  }
};
