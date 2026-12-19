import mongoose from 'mongoose';

const PayoutSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    grossAmount: { type: Number, required: true, min: 0 },
    commissionDeducted: { type: Number, required: true, min: 0 },
    netAmount: { type: Number, required: true, min: 0 },
    periodLabel: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'paid', 'rejected'],
      default: 'pending'
    },
    referenceCode: { type: String, default: '' },
    note: { type: String, default: '' },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    processedAt: { type: Date }
  },
  { timestamps: true }
);

export default mongoose.model('Payout', PayoutSchema);
