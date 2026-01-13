import mongoose from 'mongoose';

const inventoryTransactionSchema = new mongoose.Schema(
  {
    bloodUnit: { type: mongoose.Schema.Types.ObjectId, ref: 'BloodUnit', required: true },
    type: {
      type: String,
      enum: [
        'donation_in',
        'allocate',
        'issue',
        'return',
        'discard',
        'expire',
        'transfer_in',
        'transfer_out'
      ],
      required: true
    },
    quantity: { type: Number, required: true, default: 0 },
    referenceType: { type: String, enum: ['BloodRequest', 'Transfusion'] },
    referenceId: { type: mongoose.Schema.Types.ObjectId },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
    notes: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model('InventoryTransaction', inventoryTransactionSchema);
