import mongoose from 'mongoose';

const PlatformSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    platformName: { type: String, default: 'ShopEZ' },
    defaultCommissionRate: { type: Number, default: 10, min: 0, max: 50 },
    taxRate: { type: Number, default: 8, min: 0, max: 30 },
    shippingFee: { type: Number, default: 49, min: 0 },
    freeShippingThreshold: { type: Number, default: 999, min: 0 },
    lowStockGlobalThreshold: { type: Number, default: 10, min: 0 },
    supportEmail: { type: String, default: 'support@shopez.com' },
    allowSellerAutoApprove: { type: Boolean, default: false },
    maintenanceMode: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model('PlatformSetting', PlatformSettingSchema);
