import mongoose from 'mongoose';

const transfusionLogSchema = new mongoose.Schema(
  {
    patientName: { type: String, required: true },
    bloodGroup: { type: String, required: true },
    units: { type: Number, required: true },
    notes: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model('TransfusionLog', transfusionLogSchema);
