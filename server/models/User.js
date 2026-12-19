import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const AddressSchema = new mongoose.Schema(
  {
    label: { type: String, default: 'Home', trim: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, default: 'India', trim: true },
    isDefault: { type: Boolean, default: false }
  },
  { _id: true }
);

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters']
    },
    role: {
      type: String,
      enum: ['customer', 'seller', 'admin', 'delivery'],
      default: 'customer'
    },
    phone: { type: String, default: '', trim: true },
    avatar: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    addresses: [AddressSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    sellerProfile: {
      storeName: { type: String, default: '', trim: true },
      description: { type: String, default: '', trim: true },
      gstNumber: { type: String, default: '', trim: true },
      bankAccount: { type: String, default: '', trim: true },
      ifscCode: { type: String, default: '', trim: true },
      approvalStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      commissionRate: { type: Number, default: 10, min: 0, max: 50 }
    },
    deliveryProfile: {
      vehicleType: { type: String, default: 'Bike', trim: true },
      vehicleNumber: { type: String, default: '', trim: true },
      zone: { type: String, default: 'Central City', trim: true },
      isAvailable: { type: Boolean, default: true }
    }
  },
  { timestamps: true }
);

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', UserSchema);
