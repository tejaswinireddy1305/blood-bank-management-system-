import mongoose from 'mongoose';

const requestLogSchema = new mongoose.Schema(
  {
    requester: { type: String, required: true },
    bloodGroup: { type: String, required: true },
    units: { type: Number, required: true },
    urgency: { type: String, enum: ['Normal', 'High', 'Critical'], default: 'Normal' },
    notes: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model('RequestLog', requestLogSchema);
