import User from '../models/User.js';
import PlatformSetting from '../models/PlatformSetting.js';
import generateToken from '../utils/generateToken.js';
import { notifyAdmins } from '../utils/inventoryHelper.js';

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  avatar: user.avatar,
  isActive: user.isActive,
  addresses: user.addresses,
  wishlist: user.wishlist,
  sellerProfile: user.sellerProfile,
  deliveryProfile: user.deliveryProfile,
  createdAt: user.createdAt
});

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, storeName, vehicleType, vehicleNumber, zone } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists with this email');
    }

    // Allow customer, admin, seller, or delivery registration
    const allowedSelfRoles = ['customer', 'admin', 'seller', 'delivery'];
    const assignedRole = allowedSelfRoles.includes(role) ? role : 'customer';

    const settings = await PlatformSetting.findOne({ key: 'default' });
    const autoApprove = settings?.allowSellerAutoApprove ?? false;

    const userPayload = {
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: assignedRole,
      phone: phone || ''
    };

    if (assignedRole === 'seller') {
      userPayload.sellerProfile = {
        storeName: storeName || `${name}'s Store`,
        approvalStatus: autoApprove ? 'approved' : 'pending',
        commissionRate: settings?.defaultCommissionRate ?? 10
      };
    }

    if (assignedRole === 'delivery') {
      userPayload.deliveryProfile = {
        vehicleType: vehicleType || 'Bike',
        vehicleNumber: vehicleNumber || '',
        zone: zone || 'Central City',
        isAvailable: true
      };
    }

    const user = await User.create(userPayload);

    if (assignedRole === 'seller' && !autoApprove) {
      await notifyAdmins({
        title: 'New Seller Registration',
        message: `${user.sellerProfile.storeName} (${user.name}) requested seller approval.`,
        type: 'seller',
        link: '/admin/users'
      });
    }

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        ...sanitizeUser(user),
        token: generateToken(user._id, user.role)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error('Your account has been deactivated. Contact support.');
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        ...sanitizeUser(user),
        token: generateToken(user._id, user.role)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, phone, avatar, sellerProfile, deliveryProfile } = req.body;
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;

    if (user.role === 'seller' && sellerProfile) {
      user.sellerProfile = {
        ...user.sellerProfile.toObject(),
        storeName: sellerProfile.storeName ?? user.sellerProfile.storeName,
        description: sellerProfile.description ?? user.sellerProfile.description,
        gstNumber: sellerProfile.gstNumber ?? user.sellerProfile.gstNumber,
        bankAccount: sellerProfile.bankAccount ?? user.sellerProfile.bankAccount,
        ifscCode: sellerProfile.ifscCode ?? user.sellerProfile.ifscCode
      };
    }

    if (user.role === 'delivery' && deliveryProfile) {
      user.deliveryProfile = {
        ...user.deliveryProfile.toObject(),
        vehicleType: deliveryProfile.vehicleType ?? user.deliveryProfile.vehicleType,
        vehicleNumber: deliveryProfile.vehicleNumber ?? user.deliveryProfile.vehicleNumber,
        zone: deliveryProfile.zone ?? user.deliveryProfile.zone,
        isAvailable: deliveryProfile.isAvailable ?? user.deliveryProfile.isAvailable
      };
    }

    await user.save();
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      res.status(400);
      throw new Error('Current password and a new password (min 6 chars) are required');
    }

    const user = await User.findById(req.user._id);
    if (!(await user.comparePassword(currentPassword))) {
      res.status(400);
      throw new Error('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const { label, fullName, phone, street, city, state, postalCode, country, isDefault } = req.body;

    if (!fullName || !phone || !street || !city || !state || !postalCode) {
      res.status(400);
      throw new Error('Please fill in all required address fields');
    }

    if (isDefault || user.addresses.length === 0) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    user.addresses.push({
      label: label || 'Home',
      fullName,
      phone,
      street,
      city,
      state,
      postalCode,
      country: country || 'India',
      isDefault: Boolean(isDefault || user.addresses.length === 0)
    });

    await user.save();
    res.status(201).json({ success: true, message: 'Address added', data: user.addresses });
  } catch (error) {
    next(error);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.addressId);
    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    await user.save();
    res.json({ success: true, message: 'Address deleted', data: user.addresses });
  } catch (error) {
    next(error);
  }
};

export const setDefaultAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses.forEach((a) => {
      a.isDefault = a._id.toString() === req.params.addressId;
    });
    await user.save();
    res.json({ success: true, message: 'Default address updated', data: user.addresses });
  } catch (error) {
    next(error);
  }
};

export const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'category', select: 'name slug' }
    });
    res.json({ success: true, data: user.wishlist || [] });
  } catch (error) {
    next(error);
  }
};

export const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => id.toString() === productId);

    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    } else {
      user.wishlist.push(productId);
    }
    await user.save();

    const populated = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'category', select: 'name slug' }
    });

    res.json({
      success: true,
      message: exists ? 'Removed from wishlist' : 'Added to wishlist',
      data: populated.wishlist
    });
  } catch (error) {
    next(error);
  }
};
