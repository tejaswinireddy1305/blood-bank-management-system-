import mongoose from 'mongoose';

const transfusionSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipient', required: true },
    units: [
      {
        bloodUnit: { type: mongoose.Schema.Types.ObjectId, ref: 'BloodUnit', required: true },
        volumeMl: { type: Number }
      }
    ],
    indication: { type: String },
    dateStarted: { type: Date, required: true },
    dateCompleted: { type: Date },
    reactions: { type: String },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
    outcome: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model('Transfusion', transfusionSchema);
