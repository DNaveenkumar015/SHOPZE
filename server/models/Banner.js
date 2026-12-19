import mongoose from 'mongoose';

const BannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    image: { type: String, default: '' },
    ctaText: { type: String, default: 'Shop Now', trim: true },
    ctaLink: { type: String, default: '/shop', trim: true },
    position: { type: String, enum: ['hero', 'promo'], default: 'hero' },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model('Banner', BannerSchema);
