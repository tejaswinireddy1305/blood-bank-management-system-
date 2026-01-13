import mongoose from 'mongoose';

const bloodRequestSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipient', required: true },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
    bloodGroup: { type: String, required: true },
    unitsRequested: { type: Number, required: true },
    priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' },
    reason: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'issued', 'completed', 'cancelled'], default: 'pending' },
    neededBy: { type: Date }
  },
  { timestamps: true }
);

export default mongoose.model('BloodRequest', bloodRequestSchema);
